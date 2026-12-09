
const Modal = ({
  onDeleteAll,
  chatToDelete,
  onDeleteChat,
  onCancelDelete,
  chats = [],
  setIsDeleteAllChat,
  isDeleteAllChat,
}) => {
  const hasChats = chats.length > 0;
  const isSingleDelete = Boolean(chatToDelete);

  // Don't render modal when no delete action is active
  if (!isDeleteAllChat && !chatToDelete) {
    return null;
  }

  return (
    <div
      className="
        fixed inset-0 z-[100]
        flex items-center justify-center
        bg-black/40 p-4
        backdrop-blur-sm
        animate-in fade-in duration-200
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          isSingleDelete
            ? onCancelDelete()
            : setIsDeleteAllChat(false);
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="
          w-full max-w-md
          rounded-2xl
          border border-zinc-200
          bg-white p-6
          shadow-2xl shadow-black/10
          animate-in fade-in zoom-in-95 duration-200
        "
      >
        {/* Modal title */}
        <h3 className="mb-3 text-lg font-semibold tracking-tight text-zinc-900">
          {isSingleDelete
            ? "Delete this conversation?"
            : hasChats
              ? "Delete all conversations?"
              : "No conversations available"}
        </h3>

        {/* Modal description */}
        <p className="mb-6 text-sm leading-relaxed text-zinc-500">
          {isSingleDelete
            ? "This action cannot be undone. This conversation will be permanently deleted."
            : hasChats
              ? "This action cannot be undone. All your conversations will be permanently deleted."
              : "There are no conversations available to delete."}
        </p>

        {/* Action buttons */}
        <div className="flex items-center justify-end gap-3">
          {/* Cancel */}
          <button
            type="button"
            onClick={() =>
              isSingleDelete
                ? onCancelDelete()
                : setIsDeleteAllChat(false)
            }
            className="
              cursor-pointer
              rounded-xl
              border border-zinc-200
              bg-white
              px-4 py-2.5
              text-sm font-medium text-zinc-600
              transition-all duration-200
              hover:bg-zinc-50 hover:text-zinc-900
              active:scale-[0.98]
            "
          >
            Cancel
          </button>

          {/* Delete */}
          <button
            type="button"
            onClick={
              isSingleDelete
                ? onDeleteChat
                : onDeleteAll
            }
            className="
              cursor-pointer
              rounded-xl
              bg-red-600
              px-5 py-2.5
              text-sm font-medium text-white
              shadow-sm
              transition-all duration-200
              hover:bg-red-700
              active:scale-[0.98]
            "
          >
            {isSingleDelete ? "Delete" : "Delete All"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
