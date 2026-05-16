import { useEffect } from "react";
import { getGitHubProfile } from "./services/github";
import { getRoast } from "./services/groq";

    function App() {
        useEffect(() => {
            getGitHubProfile("justizha")
                .then((profile) => {
                    console.log("GITHUB PROFILE:", profile);
                    return getRoast(profile);
                })
                .then((roast) => {
                    console.log("ROAST RESULT:", roast);
                })
                .catch((err) => {
                    console.error("ERROR:", err);
                });
        }, []);
    
        return <div>Testing GitHub + Groq...</div>;
    }

export default App;
