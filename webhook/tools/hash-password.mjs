// Makes the value for the CALENDAR_PASSWORD_HASH environment variable (Vercel) of the upload calendar.
//   node webhook/tools/hash-password.mjs
// It asks for the password twice without showing it, then prints a line like scrypt$…$… to paste into Vercel.
// The password itself is not saved anywhere.
import readline from "node:readline";
import { hashPassword } from "../lib/auth.js";

function ask(question) {
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let muted = false;
    rl._writeToOutput = s => { if (!muted) rl.output.write(s); };
    rl.question(question, answer => { rl.output.write("\n"); rl.close(); resolve(answer); });
    muted = true;
  });
}

const a = await ask("Calendar password: ");
const b = await ask("Same password again: ");
if (!a || a !== b) {
  console.error(a ? "The two passwords don't match. Nothing was made." : "Empty password. Nothing was made.");
  process.exit(1);
}
if (a.length < 10) console.error("Tip: a longer password (10+ characters) is much harder to guess.");
console.log("\nPaste this as CALENDAR_PASSWORD_HASH in Vercel → Project → Settings → Environment Variables:\n");
console.log(await hashPassword(a));
