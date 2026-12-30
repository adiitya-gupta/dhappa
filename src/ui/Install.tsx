import { useState } from "react";
import { install, isApple, useInstall } from "../core/install";
import { Icon, Sheet } from "./parts";

const STEPS = isApple ? ["Open this page in Safari", "Tap the Share button", "Tap \"Add to Home Screen\", then Add"] : ["Open this page in Chrome", "Tap the menu (three dots)", "Tap \"Install app\" or \"Add to Home screen\""];
export function InstallButton({ card }: { card?: boolean }) {
  const done = useInstall((s) => s.done), [help, setHelp] = useState(false); if (done || (card && isApple)) return null; // on iPhone the installed app starts empty, so offer it only before setup
  const tap = async () => { if (!(await install())) setHelp(true); };
  return <>{card ? <button className="card tap row" onClick={tap}><span className="art"><Icon n="down" /></span><span className="grow"><b>Install the app</b><br /><small className="mut">Opens from your home screen, full screen</small></span><Icon n="right" /></button> : <button className="btn dark" onClick={tap}><Icon n="down" />Install app</button>}
    {help && <Sheet title="Install Dhappa" onClose={() => setHelp(false)}><ol className="install">{STEPS.map((t, i) => <li key={t}><b>{i + 1}</b><span>{t}</span></li>)}</ol><p className="mut sm">It's free, small, and needs no app store.</p><button className="btn" onClick={() => setHelp(false)}>Got it</button></Sheet>}</>;
}
