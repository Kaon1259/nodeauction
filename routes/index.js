const router = require('express').Router();
const path = require('path');
const {renderMain, renderJoin, renderGood, createGood} = require(path.join(__dirname, '..', 'controllers'));
const { isLoggedIn, isNotLoggedIn} = require(path.join(__dirname, '..', 'middlewares'));
const upload = require(path.join(__dirname, '..', 'middlewares', 'upload')); // multer 설정(이미 만드신 것)


router.route('/')
    .get(renderMain);

router.use('/list', require('./list'));
router.use('/join', require('./join'));
router.use('/auth', require('./auth'));
router.use('/good', require('./good'));

module.exports = router;