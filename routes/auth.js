const router = require('express').Router();
const path = require('path');
const {join, login, logout} = require(path.join(__dirname, '..', 'controllers', 'auth'));
const { isLoggedIn, isNotLoggedIn} = require(path.join(__dirname, '..', 'middlewares'));

router.route('/join')
    .post(isNotLoggedIn, join);

    //local login/logout
router.route('/login')
    .post(isNotLoggedIn, login);    

router.route('/logout')
    .get(isLoggedIn, logout);

module.exports = router;