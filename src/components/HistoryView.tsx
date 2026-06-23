import { Download, FileVideo, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface HistoryItem {
  id: string;
  title: string;
  date: string;
  duration: string;
  status: "complete" | "processing" | "failed";
  downloadUrl?: string;
}

interface HistoryViewProps {
  items: HistoryItem[];
}

const statusLabels: Record<HistoryItem["status"], { text: string; className: string }> = {
  complete: { text: "Completed", className: "bg-accent/10 text-accent" },
  processing: { text: "Processing", className: "bg-primary/10 text-primary" },
  failed: { text: "Failed", className: "bg-destructive/10 text-destructive" },
};

const HistoryView = ({ items }: HistoryViewProps) => {
  const handleDownload = (item: HistoryItem) => {
    if (!item.downloadUrl) return;
    const a = document.createElement("a");
    a.href = item.downloadUrl;
    a.download = `${item.title}-isl.mp4`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };
  if (items.length === 0) {
    return (
      <div className="sl-surface p-12 text-center">
        <FileVideo className="w-12 h-12 text-muted-foreground mx-auto mb-3" aria-hidden="true" />
        <h2 className="text-lg font-semibold sl-heading mb-1">No translations yet</h2>
        <p className="text-sm sl-subtext">Your completed translations will appear here</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold sl-heading mb-4">Translation History</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((item) => {
          const status = statusLabels[item.status];
          return (
            <div key={item.id} className="sl-surface p-5 flex flex-col gap-3">
              {/* Thumbnail placeholder */}
              <div className="aspect-video rounded-lg bg-muted border flex items-center justify-center">
                <FileVideo className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
              </div>

              <div className="flex-1">
                <p className="font-medium text-foreground truncate">{item.title}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1 text-xs sl-subtext">
                    <Calendar className="w-3 h-3" aria-hidden="true" />
                    {item.date}
                  </span>
                  <span className="text-xs sl-subtext">{item.duration}</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${status.className}`}>
                  {status.text}
                </span>
                {item.status === "complete" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-accent hover:text-accent/80"
                    aria-label={`Download ${item.title}`}
                    onClick={() => handleDownload(item)}
                    disabled={!item.downloadUrl}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HistoryView;
