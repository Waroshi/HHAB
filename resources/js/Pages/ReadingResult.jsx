import Scan from './Scan';

export default function ReadingResult({ receipt }) {
    return <Scan receipt={receipt} startWithManualEntry />;
}
