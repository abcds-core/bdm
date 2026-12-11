// AddGuestModal.jsx
import { useEffect, useRef, useState } from "react";
import { X, UserPlus } from "lucide-react";
import "./AddGuestModal.css";

export default function AddGuestModal({
  open,
  initialName = "",
  onClose,
  onAdd,
}) {
  const dialogRef = useRef(null);
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");

  // Sync the `open` prop with the native dialog
  useEffect(() => {
    const dlg = dialogRef.current;
    if (open && !dlg.open) {
      setName(initialName);
      setOrganization("");
      dlg.showModal();
    }
    if (!open && dlg.open) dlg.close();
  }, [open, initialName]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd({ name: name.trim(), organization: organization.trim() });
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className="tpb-modal"
      onClose={onClose} // fires on Esc too
      onClick={(e) => {
        // click on the backdrop (the dialog element itself) closes it
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <form onSubmit={handleSubmit} className="tpb-modal__form">
        <div className="tpb-modal__header">
          <h3 className="tpb__heading">Add Guest Author</h3>
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <label htmlFor="guest-name">Name</label>
        <input
          id="guest-name"
          className="tpb__input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
          required
        />

        <label htmlFor="guest-org">Organization</label>
        <input
          id="guest-org"
          className="tpb__input"
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
        />

        <div className="tpb-modal__actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="tpb__add-guest-btn">
            <UserPlus size={14} /> Add
          </button>
        </div>
      </form>
    </dialog>
  );
}
