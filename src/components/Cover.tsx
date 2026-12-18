import { Feather, Landmark, Flower2, Waves, Sailboat, Sun } from "lucide-react";
const icons = [Feather, Flower2, Landmark, Sun, Sailboat, Waves];
export function Cover({
  number,
  title,
  author,
}: {
  number: number;
  title: string;
  author: string;
}) {
  const Icon = icons[number % icons.length];
  return (
    <div className={"cover c" + (number % icons.length)} aria-hidden="true">
      <div className="frame">
        <span>✦</span>
        <strong>{title}</strong>
        <small>{author}</small>
        <Icon strokeWidth={1.1} size={42} />
        <div className="ornament">◆</div>
      </div>
    </div>
  );
}
