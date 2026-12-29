import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
import { X, Camera } from "lucide-react";
import { cleanAddress, cleanTitle, formatDate } from "@/lib/utils";
import { Badge, StatusBadge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const priorityTones: Record<string, BadgeTone> = {
  urgent: "danger",
  high: "danger",
  medium: "warning",
  low: "neutral",
};

const inputClasses =
  "h-10 min-w-0 flex-1 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink placeholder:text-faint";

function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-faint">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm text-ink">{children}</dd>
    </div>
  );
}

export default function ReportDetailsModal({
  open,
  onClose,
  report,
  onAssign,
  onAddComment,
}: {
  open: boolean;
  onClose: () => void;
  report: any;
  onAssign?: (staff: string) => void;
  onAddComment?: (comment: string) => void;
}) {
  const [staff, setStaff] = useState("");
  const [comment, setComment] = useState("");
  // Remembers which photo failed, so one broken photo does not hide the others.
  const [failedImage, setFailedImage] = useState<string | null>(null);

  if (!report) return null;

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40" />
        </Transition.Child>
        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-3xl overflow-hidden rounded-xl border border-line bg-surface text-left shadow-xl">
                <div className="flex items-start justify-between gap-4 border-b border-line p-5">
                  <div className="min-w-0">
                    <Dialog.Title
                      as="h3"
                      className="break-words text-lg font-semibold text-ink"
                    >
                      {cleanTitle(report.title)}
                    </Dialog.Title>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {report.status && <StatusBadge status={report.status} />}
                      {report.priority && (
                        <Badge tone={priorityTones[report.priority]}>
                          {report.priority} priority
                        </Badge>
                      )}
                      {report.category && <Badge>{report.category}</Badge>}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    aria-label="Close"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                <div className="max-h-[75vh] space-y-6 overflow-y-auto p-5">
                  {report.image_url &&
                    (failedImage !== report.image_url ? (
                      <img
                        src={report.image_url}
                        alt="Photo attached to the report"
                        className="h-64 w-full rounded-lg border border-line object-cover"
                        onError={() => setFailedImage(report.image_url)}
                      />
                    ) : (
                      <div className="flex h-40 flex-col items-center justify-center rounded-lg bg-subtle text-sm text-faint">
                        <Camera className="mb-2 h-8 w-8" />
                        Image could not be loaded
                      </div>
                    ))}

                  <dl className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <Detail label="Description">
                        {report.description || "No description provided"}
                      </Detail>
                    </div>
                    <Detail label="Location">
                      {cleanAddress(report.address) || "Location not specified"}
                    </Detail>
                    <Detail label="Reporter">
                      {report.reporter || "Anonymous"}
                    </Detail>
                    <Detail label="Submitted">
                      {formatDate(report.created_at)}
                    </Detail>
                    {report.resolved_at && (
                      <Detail label="Resolved">
                        {formatDate(report.resolved_at)}
                      </Detail>
                    )}
                    {report.assigned_to && (
                      <Detail label="Assigned to">{report.assigned_to}</Detail>
                    )}
                  </dl>

                  <div className="grid grid-cols-1 gap-4 border-t border-line pt-5 md:grid-cols-2">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (staff && onAssign) {
                          onAssign(staff);
                          setStaff("");
                        }
                      }}
                    >
                      <label
                        htmlFor="assign-staff"
                        className="mb-1.5 block text-sm font-medium text-ink"
                      >
                        Assign to staff
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="assign-staff"
                          value={staff}
                          onChange={(e) => setStaff(e.target.value)}
                          placeholder="Staff name or email"
                          className={inputClasses}
                        />
                        <Button type="submit">Assign</Button>
                      </div>
                    </form>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (comment && onAddComment) {
                          onAddComment(comment);
                          setComment("");
                        }
                      }}
                    >
                      <label
                        htmlFor="add-comment"
                        className="mb-1.5 block text-sm font-medium text-ink"
                      >
                        Add comment
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="add-comment"
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Write a comment"
                          className={inputClasses}
                        />
                        <Button type="submit" variant="outline">
                          Add
                        </Button>
                      </div>
                    </form>
                  </div>

                  {report.comments && report.comments.length > 0 && (
                    <div className="border-t border-line pt-5">
                      <h4 className="mb-3 text-sm font-medium text-ink">
                        Comments
                      </h4>
                      <ul className="space-y-2">
                        {report.comments.map((c: any, i: number) => (
                          <li key={i} className="rounded-lg bg-subtle p-3">
                            <p className="text-sm text-ink">
                              {typeof c === "string" ? c : c.text || c.comment}
                            </p>
                            {typeof c === "object" && c.created_at && (
                              <p className="mt-1 text-xs text-faint">
                                {formatDate(c.created_at)}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
