document.addEventListener("DOMContentLoaded",()=>{
    chrome.storage.sync.get(['geminiAPI_key'],({geminiAPI_key})=>{
        if(geminiAPI_key){
            document.getElementById("api-key").value = geminiAPI_key;
        }
    })

    document.getElementById("save-button").addEventListener("click",()=>{
        const apiKey = document.getElementById("api-key").value.trim();
        if(!apiKey) return ;

        chrome.storage.sync.set({geminiAPI_key:apiKey},()=>{
            document.getElementById("success-message").style.display = "block";
            setTimeout(()=>{window.close();},1000);
        })

    })
})