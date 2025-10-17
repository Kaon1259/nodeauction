const router = require('express').Router();
const path = require('path');
const { renderGood, createGood, renderAuction, bid } = require(path.join(__dirname, '..', 'controllers'));
const { isLoggedIn, isNotLoggedIn} = require(path.join(__dirname, '..', 'middlewares'));
const upload = require(path.join(__dirname, '..', 'middlewares', 'upload')); // multer 설정(이미 만드신 것)

router.route('/')
    .get(isLoggedIn, renderGood)
    .post(isLoggedIn, upload.single('img'), createGood)

router.route('/:id')
    .get(isLoggedIn, renderAuction);

router.route('/:id/bid')
    .post(isLoggedIn, bid);


module.exports = router;