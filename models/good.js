const { trusted } = require('mongoose');
const Sequelize = require('sequelize');

class Good extends Sequelize.Model{
    static initiate(sequelize){
        Good.init(
            {
                name: {
                    type: Sequelize.STRING(255),
                    allowNull: false,
                },
                img: {
                    type: Sequelize.STRING(200),
                    allowNull: true,
                },
                price: {
                    type: Sequelize.INTEGER,
                    allowNull: false,
                    defaultValue: 0,
                },
            },{
                sequelize,
                timestamps: true,
                underscored: false,
                modelName: 'Good',
                tableName: 'goods',
                paranoid: true,
                charset: 'utf8',
                collate: 'utf8_general_ci',
            }
        );
    }

    static associate(db) {
        db.Good.belongsTo(db.User, {as: 'Owner'});  
        db.Good.belongsTo(db.User, {as: 'Sold'});
        db.Good.hasMany(db.Auction);    
    }
}

module.exports = Good;