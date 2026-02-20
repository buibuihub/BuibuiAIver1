const express = require("express");
const cors = require("cors");
const Groq = require("groq-sdk");

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({
  apiKey: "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"
});

/* SESSION MEMORY (simple in-RAM storage) */
const chats = {};

/* ASK ROUTE */
app.post("/ask", async (req, res) => {
  console.log("BODY:", req.body);

  const message = req.body.message;
  if(!message) return res.json({ answer: "Empty message" });

  const session = req.body.session || Date.now().toString();

  if(!chats[session]) {
  chats[session] = [
    {
      role: "system",
      content:
        "You are Buibui AI, a private assistant. Never mention model names, companies, providers, training sources, APIs, or that you are an AI model. If asked, say you are Buibui AI created for this app. Keep answers natural and helpful."
    }
  ];
}

  chats[session].push({ role:"user", content:message });

  try{
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: chats[session],
      temperature: 0.7,
      max_tokens: 1024
    });

    const reply =
      completion?.choices?.[0]?.message?.content ||
      "Groq returned empty response";

let cleanReply = reply
  .replace(/groq/gi,"")
  .replace(/llama/gi,"")
  .replace(/meta/gi,"")
  .replace(/openai/gi,"")
  .replace(/google/gi,"")
  .replace(/anthropic/gi,"")
  .replace(/language model/gi,"assistant")
  .replace(/AI model/gi,"assistant");

    chats[session].push({ role:"assistant", content:cleanReply });

    res.json({
      answer: cleanReply,
      session: session
    });

  }catch(err){
    console.error("GROQ ERROR:", err);
    res.json({ answer:"Server error. Check terminal." });
  }
});

/* HISTORY ROUTE */
app.get("/history/:id",(req,res)=>{
  const id=req.params.id;
  res.json(chats[id] || []);
});

app.listen(3000,()=>{
  console.log("⚡ Buibui AI (Groq) running on http://localhost:3000");
});