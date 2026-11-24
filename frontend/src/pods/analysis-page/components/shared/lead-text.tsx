export interface LeadTextProps {
  text: string;
}

const MAX_LEAD_LENGTH = 70;

/** Bolds the key phrase before the first ": " so long bullets can be scanned. */
export const LeadText: React.FC<LeadTextProps> = ({ text }) => {
  const idx = text.indexOf(': ');
  if (idx <= 0 || idx > MAX_LEAD_LENGTH) return <span>{text}</span>;
  return (
    <span>
      <strong>{text.slice(0, idx)}</strong>
      {text.slice(idx)}
    </span>
  );
};
