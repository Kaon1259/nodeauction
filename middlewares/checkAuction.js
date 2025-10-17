const path = require('path');
const {ScheduleJob} = require('node-schedule');
const { Op } = require('sequelize');
const { Good, Auction, User, sequelize } = require(path.join(__dirname, '..','models'));

module.exports = async () => {
  console.log('checkAuction');
  try {
    const yesterday = new Date();
   // yesterday.setDate(yesterday.getDate() - 1); // 어제 시간
    yesterday.setMinutes(end.getMinutes() + 5); //3분
    const targets = await Good.findAll({
      where: {
        SoldId: null,
        createdAt: { [Op.lte]: yesterday },
      },
    });

    targets.forEach(async (good) => {
      const success = await Auction.findOne({
        where: { GoodId: good.id },
        order: [['bid', 'DESC']],
      });

      if(success){
        await Good.update({ SoldId: success.UserId }, { where: { id: good.id } });
        //await Good.setSold(success.UserId);
      
        await User.update(
            {
              money: sequelize.literal(`money - ${success.bid}`),
            }, 
            {
              where: { id: success.UserId },
            }
        );
      }
    });

    const ongoing = await Good.findAll({
        where: {
          SoldId: null,
          createAt: {[Opt.gte]: yesterday},
        }
    });

    ongoing.forEach((good)=>{
      const end = new Date();
        //end.setDate(end.getDate() + 1); //하루 뒤 종료,... //1분 뒤 종료로 설정해 보기,...
      end.setMinutes(end.getMinutes() + 3); //3분
      const job = schedule.scheduleJob(end, async()=>{
            console.log('경매종료 스케쥴 시작');
      
            const success = await Auction.findOne({
               where: {GoodId: good.id},
               order: [['bid', 'DESC']],
             });
             console.log(`success:  ${success.UserId}`);
             await good.setSold(success.UserId);
             await User.update(
                  {
                    money: sequelize.literal(`money - ${success.bid}`),
                  }, 
                  {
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
      })
  } catch (error) {
    console.error(error);
  }
};
