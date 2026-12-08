import Link from "next/link";
import { ArrowLeft, House, LockKeyhole } from "lucide-react";
import { ProductPreview } from "@/components/product-preview";

export default function DemoPage() {
  return <div className="marketing demo-page"><header className="landing-header"><div className="landing-container header-inner"><Link href="/" className="landing-brand"><span><House size={18} /></span>ProManage</Link><Link href="/" className="button button-outline"><ArrowLeft size={15} /> Back to home</Link></div></header><main className="landing-container demo-content"><div className="demo-intro"><p className="section-kicker"><span /> EXPLORE THE WORKSPACE</p><h1>Take a look around.</h1><p>Get a feel for ProManage with a sample workspace. Switch between views to explore the interface.</p><div className="demo-notice"><LockKeyhole size={16} /> Read-only preview · Sample data only · No account required</div></div><ProductPreview /><p className="demo-note">This is an illustrative preview; changes and booking actions are disabled. <Link href="/register">Create an account</Link> to use your own workspace.</p></main></div>;
}
