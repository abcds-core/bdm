import { useState } from "react";
import { GripVertical, X, Plus, UserPlus } from "lucide-react";
import "./TitlePageBuilder.css";
import AddGuestModal from "./AddGuestModal";
import AuthorPicker from "./AuthorPicker";
import { getMPIs, getSiteLeads } from "../utils/useAuthorSearch";
import { downloadCSV } from "../utils/downloadCSV";

const NOTE_COLORS = [
  "note--amber",
  "note--sky",
  "note--rose",
  "note--mint",
  "note--violet",
];
const NOTE_ROTATIONS = [-3, 2, -2, 3, -1, 1.5];

export default function TitlePageBuilder({ teamMembers = [], onGenerate }) {
  const [title, setTitle] = useState("");
  const [ordered, setOrdered] = useState([]);
  const [guestOpen, setGuestOpen] = useState(false);
  const [guestPrefill, setGuestPrefill] = useState("");
  const [dragIndex, setDragIndex] = useState(null);

  function removeFromOrdered(member) {
    setOrdered((o) => o.filter((m) => m.id !== member.id));
  }

  function addGuest({ name, organization }) {
    const guest = {
      id: `guest-${Date.now()}`,
      name,
      affiliations: [{ organization }],
      isGuest: true,
    };
    setOrdered((o) => [...o, guest]);
  }

  function handleDragStart(index) {
    setDragIndex(index);
  }

  function handleDragOver(e, index) {
    e.preventDefault();
    if (dragIndex === null || dragIndex === index) return;
    setOrdered((o) => {
      const next = [...o];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(index, 0, moved);
      return next;
    });
    setDragIndex(index);
  }

  function handleDragEnd() {
    setDragIndex(null);
  }

  function handleGenerate() {
    onGenerate?.({
      title: title.trim(),
      authors: ordered.map(({ name, affiliations, isGuest }) => ({
        name,
        affiliations,
        isGuest,
      })),
    });
  }

  function handleEmails() {
    const emails = ordered.map(({ name, email }) => ({ name, email }));
    downloadCSV(emails, "author_emails.csv");
  }

  function openGuestModal(name = "") {
    setGuestPrefill(name);
    setGuestOpen(true);
  }

  function addMPIs() {
    setOrdered((current) => {
      const have = new Set(current.map((m) => m.id));
      const toAdd = getMPIs().filter((a) => !have.has(a.id));
      return [...current, ...toAdd];
    });
  }

  function addSiteLeads() {
    setOrdered((current) => {
      const have = new Set(current.map((m) => m.id));
      const toAdd = getSiteLeads().filter((a) => !have.has(a.id));
      return [...current, ...toAdd];
    });
  }

  const selectedIds = new Set(ordered.map((m) => m.id));

  return (
    <div className="tpb">
      <button
        type="button"
        className="tpb__emails-btn"
        onClick={handleEmails}
        disabled={ordered.length === 0}
      >
        Download Emails
      </button>
      <div className="tpb__notes-section">
        <h3 className="tpb__heading">Title Page Order</h3>
        {ordered.length === 0 && (
          <p className="tpb__empty">
            Add team members or authors below, then drag notes to reorder.
          </p>
        )}
        <div className="tpb__notes">
          {ordered.map((member, index) => (
            <div
              key={member.id}
              className={`tpb__note ${NOTE_COLORS[index % NOTE_COLORS.length]} ${
                dragIndex === index ? "tpb__note--dragging" : ""
              }`}
              style={{
                "--rotate": `${NOTE_ROTATIONS[index % NOTE_ROTATIONS.length]}deg`,
              }}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
            >
              <div className="tpb__note-top">
                <GripVertical size={11} className="tpb__note-grip" />
                <span className="tpb__note-num">{index + 1}</span>
                <button
                  type="button"
                  className="tpb__note-remove"
                  onClick={() => removeFromOrdered(member)}
                  aria-label={`Remove ${member.name}`}
                >
                  <X size={11} />
                </button>
              </div>
              <span className="tpb__note-name">{member.name}</span>
              <span className="tpb__note-org">
                {member.isGuest && <em className="tpb__guest-tag"> · guest</em>}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="tpb__field">
        <label htmlFor="tpb-title">Title</label>
        <input
          id="tpb-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. ABC-DS Annual Cognitive Aging Report"
          className="tpb__input"
        />
      </div>

      <div className="tpb__toolbar">
        <button
          type="button"
          className="tpb__quick-select-btn"
          onClick={addMPIs}
        >
          <UserPlus size={14} />
          Add MPIs
        </button>

        <button
          type="button"
          className="tpb__quick-select-btn"
          onClick={addSiteLeads}
        >
          <UserPlus size={14} />
          Add Site Leads
        </button>

        <button
          type="button"
          className="tpb__generate-btn"
          onClick={handleGenerate}
          disabled={!title.trim() || ordered.length === 0}
        >
          Generate Title Page
        </button>
      </div>

      <AuthorPicker
        selectedIds={selectedIds}
        onSelect={(author) => setOrdered((o) => [...o, author])}
        onCreate={openGuestModal}
      />

      <AddGuestModal
        open={guestOpen}
        initialName={guestPrefill}
        onClose={() => setGuestOpen(false)}
        onAdd={addGuest}
      />
    </div>
  );
}
