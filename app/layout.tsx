import type {Metadata,Viewport} from "next";
import "./globals.css";
import "./forest-theme.css";
export const metadata:Metadata = {
  title:"Italian Mastery AI · Study dashboard",
  description:"A personal Italian study notebook with practical lessons, vocabulary recall, and everyday conversations.",
  manifest:"/manifest.webmanifest",
  icons:{icon:"/icon-192.png",apple:"/icon-192.png"},
  appleWebApp:{capable:true,title:"Italian Mastery"}
};
export const viewport:Viewport={width:"device-width",initialScale:1,viewportFit:"cover",themeColor:"#153b2f"};
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>{children}</body></html>;
}
