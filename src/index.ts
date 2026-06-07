import readline from "readline"
import {agent} from "./agent.js"

const rl=readline.createInterface({
    input:process.stdin,
    output:process.stdout
})

function ask(){
    rl.question("You: ",async (answer)=>{
        //here we can add the user message to the memory 
        //memory.addMessage({role:"user",content:answer})
        const response=await agent(answer);
        console.log("Agent:",response);
        ask();
    })
}

ask()