import OpenAI from "openai"
import * as dotenv from "dotenv"
dotenv.config()
import { ConversationMemory } from "./memory/conversationMemory.js"
import { toolRegistry } from "./tools/index.js";

const memory=new ConversationMemory();
const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

const tools=[
    {
        type:"function" as const,
        function:{
            name:"getWeather",
            description:"Get the current weather for a given city.",
            parameters:{
                type:"object",
                properties:{
                    city:{
                        type:"string",
                        description:"The name of the city to get the weather for."
                    }
                },
                required:["city"]
            }
        }
    },
    {
        type: "function" as const,
        function: {
        name: "calculate",
        description:
            "Evaluate a math expression",
        parameters: {
            type: "object",
            properties: {
            expression: {
                type: "string",
                description: "The math expression to evaluate, e.g. 2+2*3",},
            },
            required: ["expression"],
        },
    },
    },
    {
        type: "function" as const,
        function: {
        name: "getCurrentTime",
        description:
            "Get current date and time",
        parameters: {
            type: "object",
            properties: {},
            }
        },
    },
]

//here we are just passing the dexcription of the fucntion . 
export async function agent(userInput:string){
    //add user input to memory
    memory.addMessage("user",userInput);
    //do the first llm call. Model decides - answer directly or call a tool
    const response=await openai.chat.completions.create({
        model:"gpt-4o",
        tools,
        tool_choice:"auto",
        messages:memory.getMessages(),
        max_tokens:500
    })
    const message=response.choices[0].message;

    console.log("Tools Calls:",JSON.stringify(message.tool_calls,null,2));

    //did the model decide to call a tool?
    if(message.tool_calls && message.tool_calls.length > 0){
        const toolCall=message.tool_calls[0];
        if("function" in toolCall){
            const toolName=toolCall.function.name;
            //extract the arguments
            const args=JSON.stringify(JSON.parse(toolCall.function.arguments));
            const tool=toolRegistry[toolName as keyof typeof toolRegistry];
            if(!tool){
                throw new Error(`Tool ${toolName} not found in registry!`);
            }
            //execute the function
            const toolResult=await tool(args);
            console.log("Tool Result:",toolResult);
            //send the tool result back to the model
            const finalResponse=await openai.chat.completions.create({
                model:"gpt-4o",
                messages:[
                    ...memory.getMessages(),
                    {
                        role:"user",
                        content:`Tool Result: ${JSON.stringify(toolResult)} Using this information, answer the user's question.`
                    }
                ],
                max_tokens:500
                })
            const answer=JSON.stringify(finalResponse.choices[0].message ?? "")
            //save final answer
            memory.addMessage("assistant", answer);
            return answer;
            }
        }
    //no tool calls, just return the model's response
    const answer=JSON.stringify(message.content ?? "")
    memory.addMessage("assistant", answer);
    return answer;
}