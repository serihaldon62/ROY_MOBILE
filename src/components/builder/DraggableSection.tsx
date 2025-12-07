import { GripVertical, Settings, Trash2 } from "lucide-react";
import { SectionContent } from "./SectionSettings";
import { SectionRenderer } from "./SectionRenderer";

interface DraggableSectionProps {
  section: {
    id: string;
    type: string;
    label: string;
    content?: SectionContent;
  };
  index: number;
  isDragging: boolean;
  dragOverIndex: number | null;
  onDragStart: (e: React.DragEvent, index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDragEnd: () => void;
  onDrop: (e: React.DragEvent, index: number) => void;
  onSettingsClick: (sectionId: string) => void;
  onRemove: (id: string) => void;
  isSelected: boolean;
}

export const DraggableSection = ({
  section,
  index,
  isDragging,
  dragOverIndex,
  onDragStart,
  onDragOver,
  onDragEnd,
  onDrop,
  onSettingsClick,
  onRemove,
  isSelected,
}: DraggableSectionProps) => {
  return (
    <div
      className={`group relative transition-all duration-200 ${
        isDragging ? "opacity-50 scale-[0.98]" : ""
      } ${dragOverIndex === index ? "ring-2 ring-primary ring-offset-2" : ""} ${
        isSelected ? "ring-2 ring-primary/50" : ""
      }`}
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDragEnd={onDragEnd}
      onDrop={(e) => onDrop(e, index)}
    >
      {/* Drop indicator line */}
      {dragOverIndex === index && (
        <div className="absolute -top-1 left-0 right-0 h-1 bg-primary rounded-full" />
      )}

      {/* Section Controls */}
      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <button
          onClick={() => onSettingsClick(section.id)}
          className={`p-1.5 rounded-md shadow-sm border transition-colors ${
            isSelected
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-background border-border hover:bg-secondary"
          }`}
        >
          <Settings className="w-4 h-4" />
        </button>
        <button
          onClick={() => onRemove(section.id)}
          className="p-1.5 rounded-md bg-background shadow-sm border border-border hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Drag Handle */}
      <div className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing z-10">
        <div className="p-1 rounded-md bg-background shadow-sm border border-border">
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>

      {/* Section Content */}
      <div
        className={`p-8 hover:bg-primary/5 transition-colors ${
          isSelected ? "bg-primary/5" : ""
        }`}
      >
        <SectionRenderer section={section} />
      </div>
    </div>
  );
};
