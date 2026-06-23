import { useCallback, useState } from "react";
import { Upload, FileVideo, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

const UploadZone = ({ onFileSelect, isProcessing }: UploadZoneProps) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("video/")) {
      setSelectedFile(file);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const handleSubmit = () => {
    if (selectedFile) onFileSelect(selectedFile);
  };

  const clearFile = () => setSelectedFile(null);

  return (
    <div className="sl-surface p-6">
      <h2 className="text-lg font-semibold sl-heading mb-1">Upload Lecture Video</h2>
      <p className="text-sm sl-subtext mb-4">
        Upload a lecture video to convert into Indian Sign Language animation
      </p>

      {!selectedFile ? (
        <label
          htmlFor="video-upload"
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={cn(
            "flex flex-col items-center justify-center gap-4 p-10 rounded-xl border-2 border-dashed cursor-pointer transition-all",
            dragActive
              ? "border-primary bg-sl-upload-bg scale-[1.01]"
              : "border-border hover:border-primary/50 hover:bg-muted/50"
          )}
          role="button"
          aria-label="Drag and drop a video file or click to browse"
          tabIndex={0}
        >
          <div className={cn(
            "w-16 h-16 rounded-2xl flex items-center justify-center transition-colors",
            dragActive ? "bg-primary/10" : "bg-muted"
          )}>
            <Upload className={cn("w-7 h-7", dragActive ? "text-primary" : "text-muted-foreground")} aria-hidden="true" />
          </div>
          <div className="text-center">
            <p className="font-medium text-foreground">
              {dragActive ? "Drop your video here" : "Drag & drop your video here"}
            </p>
            <p className="text-sm sl-subtext mt-1">or click to browse · MP4, AVI, MOV up to 500MB</p>
          </div>
          <input
            id="video-upload"
            type="file"
            accept="video/*"
            onChange={handleFileInput}
            className="sr-only"
            aria-label="Select video file"
          />
        </label>
      ) : (
        <div className="flex items-center gap-4 p-5 rounded-xl bg-muted/50 border">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <FileVideo className="w-6 h-6 text-primary" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground truncate">{selectedFile.name}</p>
            <p className="text-sm sl-subtext">
              {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
            </p>
          </div>
          {!isProcessing && (
            <button
              onClick={clearFile}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              aria-label="Remove selected file"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>
      )}

      {selectedFile && !isProcessing && (
        <Button
          onClick={handleSubmit}
          className="w-full mt-4"
          size="lg"
          aria-label="Start translating the uploaded video to sign language"
        >
          Start Translation
        </Button>
      )}
    </div>
  );
};

export default UploadZone;
