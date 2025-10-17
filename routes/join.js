const router = require('express').Router();
const path = require('path');
const { renderJoin } = require(path.join(__dirname, '..', 'controllers'));
const { isLoggedIn, isNotLoggedIn} = require(path.join(__dirname, '..', 'middlewares'));

router.route('/')
    .get(isNotLoggedIn, renderJoin);

module.exports = router;