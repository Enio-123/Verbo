const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// As vozes vão dentro do app em arquivos .bin.
config.resolver.assetExts.push('bin');

module.exports = config;
