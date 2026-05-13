import './global.css';
import Navbar from '../components/Navbar';

export const metadata = {
  title: 'BrainBytes — AI Tutoring',
  description: 'Your personal AI-powered learning companion',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main style={{ paddingTop: '64px', position: 'relative', zIndex: 1 }}>
          {children}
        </main>
      </body>
    </html>
  );
}