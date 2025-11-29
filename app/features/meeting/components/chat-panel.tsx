import { useMeetingStore } from "../context";
import { PanelCloseButton, PanelContainer, PanelContent, PanelHeader, PanelTitle } from "./panel-container";

export function ChatPanel() {
    const store = useMeetingStore();

    return (
        <PanelContainer>
            <PanelHeader>
                <PanelTitle>Chat</PanelTitle>
                <PanelCloseButton onClick={() => store.toggleChat()} />
            </PanelHeader>
            <PanelContent>
                {null}
                {/* Chat content will go here */}
            </PanelContent>
        </PanelContainer>
    );
}
