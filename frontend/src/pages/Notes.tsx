import { createElement, useState } from "react";
import {
  Plus,
  SquareCheck,
  TextInitial as RichTextIcon,
  Loader2,
} from "lucide-react";
import NotesView from "@/components/NotesView";
import TextEditorDialog from "@/components/TextEditor/TextEditorDialog";
import useNotesStore from "@/store";
import type { Note } from "@/types/notes.type";
import { NoteType } from "@/types/enums";
import { cn } from "@/lib/utils";
import { NOTE_TYPE_OPTIONS } from "@/shared/constants/text-editor.constant";
import { createNote, getNotes, getPinnedNotes } from "@/api/notes.api";
import useSWR from "swr";
import EmptyState from "@/components/EmptyState";
import useNotesInfinite from "@/hooks/useSWRInfinite";
import MetaData from "@/components/MetaData";

const Notes = () => {
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [note, setNote] = useState<Note>();
  const { search } = useNotesStore();
  const [isNoteAddOpen, setIsNoteAddOpen] = useState<boolean>(false);
  const {
    data: pinnedNotes = [],
    isLoading: isPinnedLoading,
    error: pinnedNotesError,
  } = useSWR(["/notes/pinned", search], ([, search]) => getPinnedNotes(search));
  const {
    data = { notes: [], totalNotes: 0 },
    isLoading,
    error,
    loadMoreNotes,
  } = useNotesInfinite(["/notes", search], getNotes);

  const handleAddNote = async (type: NoteType) => {
    const note = await createNote(type);
    setNote(note);
    setIsDialogOpen(true);
    setIsNoteAddOpen(false);
  };

  if (pinnedNotesError || error) {
    throw pinnedNotesError || error;
  }

  return (
    <>
      <MetaData
        title="Notes | Noted"
        description="Capture and organize your thoughts in Noted, your personal space for notes, ideas, and tasks."
      />
      <div className="flex flex-col gap-y-18 mt-12.5 relative w-full">
        <div className="bg-white pl-6 pr-8 h-18.5 mx-auto [&_button]:hover:cursor-pointer rounded-xl flex justify-between text-[#96918C] max-w-134  w-full items-center">
          <button
            className="w-full text-left h-full"
            onClick={() => handleAddNote(NoteType.TEXT)}
          >
            Take a note
          </button>
          <div className="flex gap-x-8 items-center">
            <button onClick={() => handleAddNote(NoteType.LIST)}>
              <SquareCheck size={22} />
            </button>
            <button onClick={() => handleAddNote(NoteType.RICHTEXT)}>
              <RichTextIcon size={20} />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-y-10">
          {pinnedNotes.length > 0 && <NotesView notes={pinnedNotes} />}
          {data.notes.length > 0 && (
            <NotesView
              notes={data.notes}
              title="other notes"
              loadMore={loadMoreNotes}
            />
          )}
          {(isLoading || isPinnedLoading) && (
            <Loader2 className="animate-spin mx-auto size-28 aspect-square text-gray-400 stroke-1" />
          )}
          {data.notes.length === 0 &&
            pinnedNotes.length === 0 &&
            !(isLoading || isPinnedLoading) && (
              <EmptyState description="Add, unarchive or restore notes from trash to view." />
            )}
        </div>
        <div
          className={cn(
            "bg-primary shadow-[0_0_10px_2px_rgba(0,0,0,0.25)] sm:max-w-sm max-w-[unset] text-white rounded-full transition-all  sm:duration-500 duration-300 w-14 h-14 px-4 flex items-center justify-center fixed bottom-8 sm:right-8 right-4",
            isNoteAddOpen && "w-[calc(100%-32px)] sm:w-full",
          )}
        >
          <div
            className={cn(
              "flex-1 min-w-0 flex items-center justify-evenly sm:justify-center opacity-0 transition-opacity duration-500",
              isNoteAddOpen && "opacity-100",
            )}
          >
            {isNoteAddOpen &&
              NOTE_TYPE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  className="flex shrink-0 gap-x-1 items-center cursor-pointer hover:bg-white/20 sm:px-4 py-2 rounded-full transition-all duration-300"
                  onClick={() => handleAddNote(option.value)}
                >
                  {createElement(option.icon, { size: 20 })}
                  <span>{option.label}</span>
                </button>
              ))}
          </div>

          <button
            type="button"
            className="shrink-0 size-8 flex items-center justify-center cursor-pointer"
            onClick={() => setIsNoteAddOpen((prev) => !prev)}
          >
            <Plus
              className={cn(
                "size-8 transition-all duration-300",
                isNoteAddOpen && "rotate-45",
              )}
            />
          </button>
        </div>
      </div>
      {isDialogOpen && (
        <TextEditorDialog onOpenChange={setIsDialogOpen} note={note!} />
      )}
    </>
  );
};

export default Notes;
