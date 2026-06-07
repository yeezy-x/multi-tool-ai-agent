type ChatMessage={
    role:MessageRole,
    content:string
}

type MessageRole="user" | "assistant" | "system"

export class ConversationMemory {
    private messages:ChatMessage[]=[];
    addMessage(role:MessageRole, content:string){
        this.messages.push({
            role,
            content
        })
    }
    getMessages(){
        return this.messages;
    }
    clear(){
        this.messages=[];
    }
}