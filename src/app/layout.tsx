import type { Metadata } from 'next';
import './globals.css';
import './light-explorer.css';
export const metadata: Metadata = {title:'Human Anatomy Explorer',description:'An interactive anatomy exploration foundation.'};
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>}
