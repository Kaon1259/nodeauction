const router = require('express').Router();
const path = require('path');
const { renderList } = require(path.join(__dirname, '..', 'controllers'));
const { isLoggedIn, isNotLoggedIn} = require(path.join(__dirname, '..', 'middlewares'));

router.route('/')
    .get(isLoggedIn, renderList);

module.exports = router;