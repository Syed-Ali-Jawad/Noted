import {
  BasicTextStyleButton,
  CreateLinkButton,
  FormattingToolbar,
  useEditorState,
} from "@blocknote/react";
import { Check, Image, Loader2, Redo2, Undo2 } from "lucide-react";
import { useEffect, useId, useState, type ChangeEvent } from "react";
import type { BlockNoteEditor } from "@blocknote/core";
import { NoteType } from "@/types/enums";
import { cn } from "@/lib/utils";
import { useFormContext, useWatch } from "react-hook-form";
import type { NoteColor } from "@/types/notes.type";
import CustomBlockTypeSelect from "../CustomBlockTypeSelect";
import ColorSelect from "./ColorSelect";
import { undo, redo } from "@tiptap/pm/history";

interface CustomToolbarProps {
  editor: BlockNoteEditor<any, any, any>;
  isSaving: boolean;
  showSaving: boolean;
  onUndo: () => void;
  onImageSelect: (file: File) => void;
  isUploadingImage: boolean;
}

const CustomToolbar = ({
  editor,
  isSaving,
  showSaving,
  onUndo,
  onImageSelect,
  isUploadingImage,
}: CustomToolbarProps) => {
  const { setValue } = useFormContext();
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  const { canUndo, canRedo } = useEditorState({
    editor,
    selector: ({ editor }) => ({
      canUndo: editor.canExec(undo),
      canRedo: editor.canExec(redo),
    }),
  });

  const color = useWatch({
    name: "color",
  });

  const handleColorPick = (color: NoteColor) =>
    setValue("color", color, { shouldDirty: true, shouldValidate: true });

  const noteType = useWatch({
    name: "type",
  });

  // const handleTypeChange = (type: NoteType) => {
  //   setValue("type", type, {
  //     shouldDirty: true,
  //     shouldTouch: true,
  //   });
  // };

  useEffect(() => {
    const viewport = window.visualViewport;

    if (!viewport) return;

    const updateKeyboardOffset = () => {
      const offset = Math.max(
        0,
        window.innerHeight - viewport.height - viewport.offsetTop,
      );

      setKeyboardOffset(offset);
    };

    updateKeyboardOffset();

    viewport.addEventListener("resize", updateKeyboardOffset);
    viewport.addEventListener("scroll", updateKeyboardOffset);

    return () => {
      viewport.removeEventListener("resize", updateKeyboardOffset);
      viewport.removeEventListener("scroll", updateKeyboardOffset);
    };
  }, []);

  return (
    <div
      className="fixed sm:absolute  bg-white sm:bg-[unset]  max-w-screen sm:max-w-[unset] bottom-0 sm:bottom-3 sm:left-1/2 sm:-translate-x-1/2 w-full sm:w-[95%] min-h-9"
      style={
        window.innerWidth > 640
          ? {}
          : {
              bottom: keyboardOffset,
            }
      }
    >
      <FormattingToolbar>
        <div className="flex w-full pr-3 items-center justify-between">
          <div className="flex gap-x-1 items-center flex-wrap">
            <button
              disabled={!canUndo}
              onClick={() => {
                editor.undo();
                onUndo();
              }}
              className="flex h-7.5 w-7.5 items-center justify-center rounded-sm text-(--bn-colors-menu-text) transition-colors hover:bg-(--bn-colors-hovered-background) disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Undo2 size={16} />
            </button>
            <button
              disabled={!canRedo}
              onClick={() => editor.redo()}
              className="flex h-7.5 w-7.5 items-center justify-center rounded-sm text-(--bn-colors-menu-text) transition-colors hover:bg-(--bn-colors-hovered-background) disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Redo2 size={16} />
            </button>
            <div className="border-l-2 border-l-slate-300 h-4 mx-1" />
            {/* <NoteTypeSelect value={noteType} onChange={handleTypeChange} /> */}
            {/* <div className="border-l-2 border-l-slate-300  h-4 mx-2" /> */}
            {noteType === NoteType.RICHTEXT && <CustomBlockTypeSelect />}
            <BasicTextStyleButton basicTextStyle="bold" />
            <BasicTextStyleButton basicTextStyle="italic" />
            <BasicTextStyleButton basicTextStyle="strike" />
            <CreateLinkButton />
            <ImageInput
              onImageSelect={onImageSelect}
              isUploadingImage={isUploadingImage}
            />
            <div className="border-l-2 border-l-slate-300  h-4 ml-1" />
            <ColorSelect selectedColor={color} handleSelect={handleColorPick} />
          </div>
          <div
            className={cn(
              "text-(--bn-colors-menu-text) opacity-0 transition-opacity duration-300",
              showSaving && "opacity-100",
            )}
          >
            {isSaving ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Check size={20} />
            )}
          </div>
        </div>
      </FormattingToolbar>
    </div>
  );
};

export default CustomToolbar;

const ImageInput = ({
  onImageSelect,
  isUploadingImage,
}: {
  onImageSelect: (file: File) => void;
  isUploadingImage: boolean;
}) => {
  const inputId = useId();
  const handleImageSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    
    onImageSelect(file);
    e.target.value = "";
  };

  return (
    <div className="w-7.5 h-7.5 flex items-center justify-center">
      <input
        type="file"
        className="hidden"
        id={inputId}
        accept="image/jpeg,image/png,image/webp"
        disabled={isUploadingImage}
        onChange={handleImageSelect}
      />
      <label
        htmlFor={inputId}
        className={cn("cursor-pointer", isUploadingImage && "opacity-50")}
      >
        {isUploadingImage ? (
          <Loader2 className="animate-spin text-(--bn-colors-menu-text)" size={17} />
        ) : (
          <Image className="text-(--bn-colors-menu-text)" size={17} />
        )}
      </label>
    </div>
  );
};

// const NoteTypeSelect = ({
//   value,
//   onChange,
// }: {
//   value: NoteType;
//   onChange: (val: NoteType) => void;
// }) => {
//   const selectedOption = NOTE_TYPE_OPTIONS.find((opt) => opt.value === value);
//   console.log(selectedOption, value)
//   return (
//     <BlockNoteStyleSelect
//       triggerElement={
//         <div className="flex items-center gap-x-2 text-xs text-(--bn-colors-menu-text)">
//           {selectedOption &&
//             createElement(selectedOption.icon, {
//               className: "w-4 h-4",
//             })}
//           {selectedOption?.label}
//         </div>
//       }
//       options={NOTE_TYPE_OPTIONS}
//       renderMenuItem={(item) => (
//         <button
//           key={item.value}
//           type="button"
//           onClick={() => onChange(item.value as NoteType)}
//           className="
//                 flex w-full max-w-46.25 cursor-pointer
//                 items-center justify-between
//                 rounded-sm px-2 py-1.5
//                 text-left text-xs
//                 text-(--bn-colors-menu-text)
//                 hover:bg-(--bn-colors-hovered-background)
//               "
//         >
//           <div className="flex items-center gap-x-2">
//             {createElement(item.icon, {
//               className: "w-4 h-4",
//             })}
//             {item.label}
//           </div>

//           {value === item.value && <Icons.BlockNoteIcon />}
//         </button>
//       )}
//     />
//   );
// };
