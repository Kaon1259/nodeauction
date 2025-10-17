const path = require('path');
const { Op } = require('sequelize');
const schedule = require('node-schedule');
// const { sequelize } = require('../models');
const {Good, User, Auction, sequelize} = require(path.join(__dirname, '..', 'models'));

exports.renderMain = async(req, res, next)=> {
    try{
        const yesterday = new Date();
        //yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setMinutes(yesterday.getMinutes() - 3); //3분

        const user = req.user;
        const goods = await Good.findAll({
            where: {
                SoldId: null, // 판매된 상품이 아님
                createdAt: {
                [Op.gte]: yesterday, // createdAt >= 어제
                },
            },
            order: [['createdAt', 'DESC']], // 최신순 정렬 (선택)
            }
        );

        return res.render('main', {title: 'Auction', user, goods});
    }catch(err)
    {
        console.log(err);
        next(err);
    }
}

exports.renderJoin = async(req, res, next)=> {
    return res.render('join', {title: '회원가입', user : req.user || req.session?.user || null});
}

exports.renderGood = async(req, res, next)=> {
    return res.render('good', {title: '상품등록', user : req.user || req.session?.user || null});
}

exports.createGood = async(req, res, next) =>{
    try{
        const {name, price} = req.body;
        const OwnerId = req.user.id;
        const imgName = req.file.filename;

        console.log(`createGood:file ${req.file}`);

        const good = await Good.create({
            OwnerId: OwnerId,
            name,
            img: imgName,
            price
            },
        );

        //schedule 등록
        const end = new Date();
        //end.setDate(end.getDate() + 1); //하루 뒤 종료,... //1분 뒤 종료로 설정해 보기,...
        end.setMinutes(end.getMinutes() + 3); //2분

        const job = schedule.scheduleJob(end, async()=>{
            console.log('경매종료 스케쥴 시작');

            const success = await Auction.findOne({
                where: {GoodId: good.id},
                order: [['bid', 'DESC']],
            });
            
            console.log(`success:  ${success.UserId}`);

            await good.setSold(success.UserId);
            await User.update({
                    money: sequelize.literal(`money - ${success.bid}`),
                }, {
                    where: {id: success.id},
                }
            )
        });

        job.on('error', (err)=>{
            console.log(`스케줄링 에러`, err);
        });
        job.on('success', ()=>{
            console.log(`스케줄링 성공`);
        })

        return res.redirect('/');
    }catch(err)
    {
        console.log(err);
        next(err);
    }  
}

exports.renderAuction = async(req, res, next)=> {
    try{
        const goodId = req.params.id;

        console.log(`renderAuction:goodId = ${goodId}`);
        const [good, auction] = await Promise.all(
            [
                Good.findOne({
                    where: {id: goodId},
                    include: {
                        model:User,
                        as: 'Owner'
                    },
                }),
             
                Auction.findAll({
                    where: {GoodId: goodId},
                    include: {model: User},
                    order: [['bid', 'ASC']],
                }),
            ]
        );

        return res.render('auction', {
            title: `${good.name} - Auction`, good, auction
            }
        );
    }catch(err)
    {
        console.log(err);
        next(err);
    }
}

exports.bid = async(req, res, next)=> {
    try{
        const {bid, msg} = req.body
        const goodId = req.params.id;
        const userId = req.user.id;
        const nick = req.user.nick;

        console.log(`bid: bid price = ${bid}, msg = ${msg}, goodId=${goodId}, userId=${userId}, nick=${nick}`);

        const good = await Good.findOne({
                where: { id: goodId },
                include:{ model:Auction },
                order: [
                    [
                        {model: Auction}, 
                        'bid', 'DESC'
                    ]
                ],
            },
        );

        if(!good){
            return res.status(404).send('해당 상품은 존재하지 않습니다.');
        }

        if(good.price >= bid){
            return res.status(403).send('시작 가격보다 높게 입찰해야 합니다.');
        }

        if(new Date(good.createdAt).valueOf() + (24*60*60*1000) < new Date()){
            return res.status(403).send('경매가 이미 종료되었습니다.');
        }

        if(good.Auctions[0]?.bid >= bid){
            return res.status(403).send('이전 입찰가 보다 높아야 합니다.');
        }

        const result = Auction.create({
            bid,
            msg,
            UserId: userId,
            GoodId: goodId,
        });

        req.app.get('io').to(goodId).emit('bid', {
            bid: result.bid,
            msg: result.msg,
            nick: nick,
        });

        return res.send('ok');
    }catch(err)
    {
        console.log(err);
        next(err);
    }
}


exports.renderList = async(req, res, next)=> {
    try{
        const userId = req.user.id;

        console.log(`renderList:userId = ${userId}`);

        
        const goods = await Good.findAll(
            {
                where: {
                            SoldId: userId
                        },
                include: {
                            model:Auction,
                        },
                order: [[{model:Auction}, 'bid', 'DESC']],

        });
             
        return res.render('list', {
            title: `${userId} - 낙찰목록`, goods
            }
        );
    }catch(err)
    {
        console.log(err);
        next(err);
    }
}


const generateRandomColor = () => {
    // 0부터 16777215 (FFFFFF의 10진수 값) 사이의 정수를 생성
    const randomHex = Math.floor(Math.random() * 16777215).toString(16);
    
    // 6자리로 패딩 (예: 'a3b1c' -> '0a3b1c')
    const paddedHex = randomHex.padStart(6, '0');
    
    // 앞에 #을 붙여 반환
    return `#${paddedHex}`;
};