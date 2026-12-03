// Animates a headline letter by letter, keeping words whole.
export default function Split({ text }: { text: string }) {
  let n = 0;
  return (
    <span aria-label={text} role="text">
      {text.split(" ").map((word, w) => (
        <span key={w} aria-hidden="true">
          <span className="word">
            {Array.from(word).map((ch, i) => <span key={i} className="char" style={{ animationDelay: `${n++ * 35}ms` }}>{ch}</span>)}
          </span>{" "}
        </span>
      ))}
    </span>
  );
}
