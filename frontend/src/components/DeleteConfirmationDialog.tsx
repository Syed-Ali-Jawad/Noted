import { Button } from "@/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";

interface DeleteConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void | Promise<void>;
  isDeleting: boolean;
  itemLabel: "note" | "notes";
}

const DeleteConfirmationDialog = ({
  open,
  onOpenChange,
  onConfirm,
  isDeleting,
  itemLabel,
}: DeleteConfirmationDialogProps) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent
      className="border-0 bg-white shadow-2xl ring-0"
      overlayClasses="bg-black/20 backdrop-blur-sm"
    >
      <DialogHeader>
        <DialogTitle>
          Permanently delete{" "}
          {itemLabel === "note" ? "this note" : "these notes"}?
        </DialogTitle>
        <DialogDescription>
          {itemLabel === "note" ? "This note" : "These notes"} will be deleted
          permanently. This action cannot be undone.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter className="border-t-0 bg-transparent">
        <DialogClose
          render={
            <Button
              className="bg-primary text-primary-foreground cursor-pointer text-white h-9 flex items-center justify-center"
              disabled={isDeleting}
            />
          }
        >
          Cancel
        </DialogClose>
        <Button variant="destructive" onClick={onConfirm} disabled={isDeleting} className="cursor-pointer hover:bg-gray-200 h-9">
          {isDeleting ? "Deleting..." : "Delete"}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

export default DeleteConfirmationDialog;
