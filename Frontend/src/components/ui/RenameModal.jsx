
import { createPortal } from "react-dom";
import { Pencil, X } from "lucide-react";

const RenameModal = ({
  isOpen,
  chat,
  value,
  onChange,
  onClose,
  onSave,
}) => {
  if (!isOpen || !chat) return null;

  return createPortal(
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
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rename-modal-title"
        className="
          w-full max-w-md
          overflow-hidden
          rounded-2xl
          border border-zinc-200
          bg-white
          shadow-2xl shadow-black/10
          animate-in fade-in zoom-in-95 duration-200
        "
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-4">
          <div className="flex items-start gap-3">
            <div
              className="
                flex size-11 shrink-0
                items-center justify-center
                rounded-xl
                bg-zinc-100
                text-zinc-800
              "
            >
              <Pencil size={19} strokeWidth={2} />
            </div>

            <div>
              <h2
                id="rename-modal-title"
                className="text-lg font-semibold tracking-tight text-zinc-900"
              >
                Rename conversation
              </h2>

              <p className="mt-1 text-sm leading-relaxed text-zinc-500">
                Give your conversation a new name.
              </p>
            </div>
          </div>

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rename dialog"
            className="
              flex size-8 shrink-0
              cursor-pointer items-center justify-center
              rounded-lg
              text-zinc-400
              transition-all duration-200
              hover:bg-zinc-100 hover:text-zinc-900
              active:scale-95
            "
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={onSave} className="px-6 pb-6">
          <label
            htmlFor="rename-chat-input"
            className="mb-2 block text-sm font-medium text-zinc-700"
          >
            Conversation name
          </label>

          <input
            id="rename-chat-input"
            type="text"
            autoFocus
            maxLength={60}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Enter conversation name"
            className="
              w-full rounded-xl
              border border-zinc-200
              bg-zinc-50
              px-4 py-3
              text-sm text-zinc-900
              placeholder:text-zinc-400
              outline-none
              cursor-text
              transition-all duration-200
              hover:border-zinc-300
              focus:border-zinc-400
              focus:bg-white
              focus:ring-4 focus:ring-zinc-100
            "
          />

          {/* Character counter */}
          <div className="mt-2 flex justify-end">
            <span className="text-xs tabular-nums text-zinc-400">
              {value.length}/60
            </span>
          </div>

          {/* Footer buttons */}
          <div className="mt-6 flex items-center justify-end gap-3">
            {/* Cancel */}
            <button
              type="button"
              onClick={onClose}
              className="
                rounded-xl
                border border-zinc-200
                bg-white
                px-4 py-2.5
                text-sm font-medium text-zinc-600
                cursor-pointer
                transition-all duration-200
                hover:bg-zinc-50 hover:text-zinc-900
                active:scale-[0.98]
              "
            >
              Cancel
            </button>

            {/* Save */}
            <button
              type="submit"
              disabled={
                !value.trim() ||
                value.trim() === chat.title
              }
              className="
                rounded-xl
                bg-zinc-900
                px-5 py-2.5
                text-sm font-medium text-white
                cursor-pointer
                shadow-sm
                transition-all duration-200
                hover:bg-zinc-700
                active:scale-[0.98]
                disabled:cursor-not-allowed
                disabled:bg-zinc-300
                disabled:text-zinc-500
                disabled:shadow-none
              "
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default RenameModal;
