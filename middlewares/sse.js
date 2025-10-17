const SSE = require('sse');


module.exports = (sever)=>{
    const sse = new SSE(sever);

    sse.on('connection', (client)=>
        {
            setInterval(()=>{
                client.send(Date.now().toString());
            }, 1000);
        }
    );
} 