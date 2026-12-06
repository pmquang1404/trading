/** Shared hierarchy for symbol/name; a company name never runs into the symbol. */
export function InstrumentHeading({
  symbol,
  name,
  level = 'h2',
  hideNameOnMobile = false,
}: {
  symbol: string;
  name: string;
  level?: 'h1' | 'h2';
  hideNameOnMobile?: boolean;
}) {
  const Heading = level;
  return (
    <div className={`instrument-heading ${hideNameOnMobile ? 'instrument-heading-compact' : ''}`}>
      <Heading>{symbol}</Heading>
      <p className="instrument-heading-name" title={name}>
        {name}
      </p>
    </div>
  );
}
