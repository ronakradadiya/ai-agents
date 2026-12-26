import OpenAI from "openai";
import dotenv from "dotenv";
import { getMenu } from "./menu.js";

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const question =
  process.argv[2] ?? "What is the cost of Paneer Roll at Namaste Eats? ";

const menuTool = {
  type: "function",
  name: "getMenu",
  description: "Get the menu items available at Namaste Eats.",
  parameters: {
    type: "object",
    properties: {},
    required: [],
    additionalProperties: false,
  },
  strict: true,
};

const config = {
  model: "gpt-4.1-mini",
  instructions:
    "You are a helpful assistant that helps answer questions about Namaste Eats Restaurant.",
};

const input = [
  {
    role: "user",
    content: question,
  },
];

const response = await client.responses.create({
  ...config,
  input,
  tools: [menuTool],
  // tools: [{ type: "web_search" }],
});

console.log("First LLM Call successful...");
console.log(response);
const call = response.output.find((o) => o.type === "function_call");

if (!call) {
  console.log("No tool call required...");
  console.log(response.output_text);
} else {
  const menu = await getMenu();

  input.push(...response.output);
  input.push({
    type: "function_call_output",
    call_id: call.call_id, //to idently the function call output, this is continuation of the previous function call
    output: JSON.stringify(menu), // menu data from tool call
  });
  console.log(input);
  console.log("Second LLM Call with tool output...");
  const finalResponse = await client.responses.create({
    ...config,
    input,
  });

  console.log("Final response:", finalResponse.output_text);
}
