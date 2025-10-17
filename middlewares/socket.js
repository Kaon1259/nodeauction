const SocketIO = require('socket.io');


module.exports = (sever, app)=>{
    const io = SocketIO(sever, {withCredentials: true, path: '/socket.io'});

    app.set('io', io);

    io.on('connection', (socket)=>{
        const req = socket.request;

        const {headers:{referer}} = req;
        const roomId = new URL(referer).pathname.split('/').at(-1);  //상품id,...
        socket.join(roomId);
        
        socket.on('connect', (socket)=>{
            console.log(`${roomdId} connected ${socket.id}`)
        })

        socket.on('disconnect', ()=>{
            socket.leave(roomId);
        })
    })
}