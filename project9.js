const record = document.getElementById("record");
const stop = document.getElementById("stop");
const play = document.getElementById("play");
const resultsHolder = document.getElementById("resultsHolder");
var recorder , chunks = []  , audioBlob, audioUrl , audio;
 
    record.addEventListener("click", async ()=>{
        const stream = await navigator.mediaDevices.getUserMedia({audio:true});
        recorder = new MediaRecorder(stream);
        chunks = [];
        recorder.ondataavailable = e=> chunks.push(e.data);
        recorder.start();
        console.log("record started........");
    })

    stop.addEventListener("click", ()=>{
        recorder.stop();
        recorder.onstop = ()=>{
            audioBlob = new Blob(chunks,{type:'audio/wav'});
             audioUrl = URL.createObjectURL(audioBlob);
             audio = new Audio(audioUrl);
             console.log("record stopped........");
            console.log(chunks);
            sendingToApi(audioBlob);

        
        }
        
    })

    play.addEventListener("click", ()=>{
        if(audio){
            audio.play();
            console.log("playing audio........");
        }
        else{
            console.log("audio not recorded ......")
        }
    })

    async function sendingToApi(audioBlob){
        const formData = new FormData();
        
        formData.append("api_token", "70beee54fab8e3275d1ac1bfb45da0f9"); 
        formData.append("file", audioBlob, "recording.wav"); 
        formData.append("return", "timecode,apple_music,spotify");


    try {
        const response = await fetch("https://api.audd.io/", {method:"POST",body: formData});
        
        const result = await response.json();
        console.log("AudD response:", result);

        if (result.status === "success" && result.result) {
        const song = result.result;
        console.log(`🎵 ${song.artist} - ${song.title} - ${song.spotify.external_urls.spotify}`);
        resultsHolder.innerHTML = `🎵 ${song.artist} - ${song.title} - <a href="${song.spotify.external_urls.spotify}" target="_blank">${song.spotify.external_urls.spotify}</a> -
            <a href="${song.song_link}" target="_blank">Spotify</a>`;

        } else {
        console.log("❌ Could not recognize the song.");
        resultsHolder.innerHTML = "❌ Could not recognize the song.";
       }
        
    }
    catch(err){
        console.error("Error sending audio to AudD API:", err);
        resultsHolder.innerHTML = "Error recognizing the song.";
    }
}