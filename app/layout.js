import './globals.css';

export const metadata = {
  title: 'Shubh Physiotherapy Healthcare Center',
  description: 'Expert physiotherapy care at your doorstep',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
