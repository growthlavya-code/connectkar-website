interface JsonLdProps {
  data: Record<string, unknown> | Array<Record<string, unknown> | null> | null;
}

export function JsonLd({ data }: JsonLdProps) {
  if (!data) return null;
  const cleaned = Array.isArray(data) ? data.filter(Boolean) : [data];
  if (!cleaned.length) return null;

  return (
    <>
      {cleaned.map((item, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
        />
      ))}
    </>
  );
}
