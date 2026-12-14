import { BlockNoteView } from "@blocknote/mantine";
import "./editor.css";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";
import { Input } from "@/ui/input";
import CustomToolbar from "./Toolbar/Toolbar";
import { FormProvider, useForm } from "react-hook-form";
import { NoteType } from "@/types/enums";
import { cn, revalidate, toast } from "@/lib/utils";
import { deleteNoteImage, updateNoteImage } from "@/api/notes.api";
import {
  NOTES_COLOR_CLASS_MAP,
  PAGE_ROUTES,
} from "@/shared/constants/constants";
import type { Note } from "@/types/notes.type";
import { useEffect, useState } from "react";
import { checkListToMarkdown, normalizeContent } from "./utils";
import useEditor from "@/hooks/useEditor";
import useSWRMutation from "swr/mutation";
import { updateSingleNote } from "@/api/notes.api";
import { DEFAULT_VALUES_EDITOR } from "@/shared/constants/text-editor.constant";
import useNotesStore from "@/store";
import { useLocation } from "react-router-dom";
import {
  optimisticallyUpdateNotesPage,
  type NotesCacheData,
} from "@/lib/notes-cache";
import { Loader2, X } from "lucide-react";

const TextEditor = ({ note }: { note: Note }) => {
  const [showSaving, setShowSaving] = useState<boolean>(false);
  const [imageUrl, setImageUrl] = useState<string | null>(note.image);
  const { pathname } = useLocation();
  const { search } = useNotesStore();
  const cachePath =
    pathname === PAGE_ROUTES.trash
      ? "/notes/trashed"
      : pathname === PAGE_ROUTES.archive
        ? "/notes/archived"
        : note.isPinned
          ? "/notes/pinned"
          : "/notes";

  const form = useForm<Note>({
    defaultValues: DEFAULT_VALUES_EDITOR,
  });

  const {
    register,
    setValue,
    watch,
    reset,
    formState: { isDirty },
  } = form;

  const { trigger: updateNote, isMutating: isSaving } = useSWRMutation<
    unknown,
    Error,
    [string, string],
    { id: string; updates: Partial<Note> },
    NotesCacheData
  >([cachePath, search], (_key, { arg }) => updateSingleNote("", { arg }), {
    onSuccess: () => {
      revalidate(
        "/notes",
        "/notes/pinned",
        "/notes/archived",
        "/notes/trashed",
      );
    },
    onError: () =>
      toast({ message: "Could not save note.", type: "destructive" }),
  });

  const { trigger: updateImage, isMutating: isUploadingImage } = useSWRMutation(
    `/notes/${note.id}/image`,
    (
      _key,
      {
        arg,
      }: {
        arg: { file: File; imageAction: "ADD" | "REPLACE" };
      },
    ) => updateNoteImage(note.id, arg.file, arg.imageAction),
    {
      onSuccess: (updatedImage) => {
        setImageUrl(updatedImage.image);
        void revalidate(
          "/notes",
          "/notes/pinned",
          "/notes/archived",
          "/notes/trashed",
        ).catch(() =>
          toast({
            message: "Image uploaded, but notes could not be refreshed.",
            type: "destructive",
          }),
        );
      },
      onError: () =>
        toast({ message: "Could not upload image.", type: "destructive" }),
    },
  );

  const { trigger: removeImage, isMutating: isDeletingImage } =
    useSWRMutation(
      `/notes/${note.id}/image/delete`,
      () => deleteNoteImage(note.id),
      {
        onSuccess: () => {
          setImageUrl(null);
          void revalidate(
            "/notes",
            "/notes/pinned",
            "/notes/archived",
            "/notes/trashed",
          ).catch(() =>
            toast({
              message: "Image removed, but notes could not be refreshed.",
              type: "destructive",
            }),
          );
        },
        onError: () =>
          toast({ message: "Could not remove image.", type: "destructive" }),
      },
    );

  const { title, color, type, content } = watch();

  const editor = useEditor({
    type,
    content: note.content,
    placeholder: "Take a note...",
  });

  useEffect(() => {
    const editorElement = document.querySelector(".note-editor");

    if (window.innerWidth > 640 || !editorElement) return;

    const handleBeforeInput = (event: Event) => {
      const inputEvent = event as InputEvent;

      if (inputEvent.inputType !== "insertParagraph") return;

      const { block } = editor.getTextCursorPosition();

      const isListItem =
        block.type === "checkListItem" ||
        block.type === "bulletListItem" ||
        block.type === "numberedListItem";

      if (isListItem) {
        event.preventDefault();

        const content = Array.isArray(block.content) ? block.content : [];

        const text = content
          .filter((item) => item.type === "text")
          .map((item) => item.text)
          .join("");

        const { state } = editor._tiptapEditor;
        const { from } = state.selection;

        const blockStart = state.doc.resolve(from).start();
        const offset = from - blockStart;

        const beforeText = text.slice(0, offset);
        const afterText = text.slice(offset);

        // Keep text before cursor in current item
        editor.updateBlock(block, {
          content: beforeText,
        });

        // Create same type of list item with remaining text
        const newBlock =
          block.type === "checkListItem"
            ? {
                type: "checkListItem" as const,
                content: afterText,
                props: {
                  checked: false,
                },
              }
            : {
                type: block.type,
                content: afterText,
              };

        editor.insertBlocks([newBlock], block.id, "after");

        const blocks = editor.document;
        const currentIndex = blocks.findIndex((b) => b.id === block.id);

        const nextBlock = blocks[currentIndex + 1];

        if (nextBlock) {
          editor.setTextCursorPosition(nextBlock.id, "start");
        }

        return;
      }

      // Everything else → soft line break
      event.preventDefault();

      const tiptap = editor._tiptapEditor;
      const { state, view } = tiptap;
      const { schema } = state;

      const hardBreak = schema.nodes.hardBreak;

      if (!hardBreak) return;

      const tr = state.tr.replaceSelectionWith(hardBreak.create());

      view.dispatch(tr);
    };

    editorElement.addEventListener("beforeinput", handleBeforeInput);

    return () => {
      editorElement.removeEventListener("beforeinput", handleBeforeInput);
    };
  }, [editor]);

  useEffect(() => {
    setImageUrl(note.image);
  }, [note.id, note.image]);

  useEffect(() => {
    reset({
      type: note.type,
      title: note.title,
      content: note.content,
      color: note.color,
    });
  }, [note.id]);

  const handleImageSelect = async (file: File) => {
    const supportedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!supportedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
      toast({
        message: "Choose a JPEG, PNG, or WebP image smaller than 5 MB.",
        type: "destructive",
      });
      return;
    }

    await updateImage({
      file,
      imageAction: imageUrl ? "REPLACE" : "ADD",
    });
  };

  const autoSave = () => {
    const timer = setTimeout(async () => {
      setShowSaving(true);

      const currentValues = form.getValues();
      const currentContent =
        currentValues.type === NoteType.LIST
          ? checkListToMarkdown(editor.document)
          : editor.blocksToMarkdownLossy(editor.document);
      const updates = {
        title: currentValues.title,
        content: currentContent,
        type: currentValues.type,
        color: currentValues.color,
      };

      try {
        await updateNote(
          { id: note.id, updates },
          {
            optimisticData: (currentData: NotesCacheData | undefined) =>
              optimisticallyUpdateNotesPage(
                currentData,
                cachePath,
                search,
                [note.id],
                updates,
              ),
            rollbackOnError: true,
            revalidate: false,
          },
        );
        form.reset({ ...currentValues, ...updates }, { keepValues: true });
      } finally {
        setShowSaving(false);
      }
    }, 800);

    return timer;
  };

  useEffect(() => {
    if (!isDirty) {
      return; // Don't autosave until the form has actually changed
    }

    const timer = autoSave();

    return () => clearTimeout(timer);
  }, [
    title,
    color,
    content,
    type,
    note.id,
    cachePath,
    search,
    updateNote,
    isDirty,
  ]);

  const handleContentChange = () => {
    if (isSaving) return;

    const markdown =
      type === NoteType.LIST
        ? checkListToMarkdown(editor.document)
        : editor.blocksToMarkdownLossy(editor.document);

    // BlockNote fires onChange during initialization,
    // so only update the form when the content actually changes.
    if (
      normalizeContent(content || note.content) === normalizeContent(markdown)
    ) {
      return;
    }

    setValue("content", markdown, { shouldDirty: true });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Backspace") return;

    const { block } = editor.getTextCursorPosition();

    if (block.type !== "checkListItem") return;

    const text = block.content
      .filter((content) => content.type === "text")
      .map((content) => content.text)
      .join("");

    if (text !== "") return;

    event.preventDefault();

    editor.removeBlocks([block.id]);
  };

  return (
    <FormProvider {...form}>
      <div
        className={cn(
          "min-w-0 w-full max-w-full  rounded-xl sm:pb-15 relative",
          NOTES_COLOR_CLASS_MAP[color],
        )}
      >
        <div className="min-w-0 w-full max-w-full flex flex-col p-3 pt-6 pb-0 px-0 sm:px-3 h-full max-h-[calc(100dvh-0.5rem)] sm:h-auto sm:max-h-[calc(100vh-11rem)] box-border overflow-auto scrollbar">
          {imageUrl && (
            <div className="relative mb-4">
              <img
                src={imageUrl}
                className="w-full max-w-full  h-full object-cover object-top rounded-lg"
              />
              <button
                type="button"
                disabled={isDeletingImage}
                onClick={() => void removeImage()}
                title="Remove Image"
                className="bg-white cursor-pointer rounded-full p-1 shadow-md absolute bottom-4 sm:bottom-8 right-3 text-slate-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeletingImage ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <X size={16} />
                )}
              </button>
            </div>
          )}

          <Input
            className="w-full min-w-0 max-w-full focus-visible:ring-0 px-3 placeholder:text-gray-400 placeholder:font-normal focus-visible:border-none border-none lg:text-[26px] md:text-[26px] text-[26px] font-bold"
            placeholder="Title"
            {...register("title")}
          />

          <div className="note-editor min-w-0 w-full max-w-full mt-2 [&_.bn-editor]:min-h-[50dvh]! [&_.bn-editor]:lg:min-h-20! [&_.bn-editor]:px-3! [&_.bn-editor]:max-w-full [&_.bn-editor]:min-w-0">
            <BlockNoteView
              editor={editor}
              formattingToolbar={false}
              theme="light"
              className="w-full min-w-0 max-w-full rounded-2xl"
              sideMenu={false}
              onChange={handleContentChange}
              onKeyDown={handleKeyDown}
            >
              <CustomToolbar
                isSaving={isSaving}
                showSaving={showSaving}
                editor={editor}
                onUndo={autoSave}
                onImageSelect={handleImageSelect}
                isUploadingImage={isUploadingImage}
              />
            </BlockNoteView>
          </div>
        </div>
      </div>
    </FormProvider>
  );
};

export default TextEditor;
