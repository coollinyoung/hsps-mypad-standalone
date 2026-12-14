// 僅在本機試用。另用輸出目錄和較低版號，日後可就地升級至正式版。
const { build } = require('../package.json');
module.exports = {
  ...build,
  directories: {output: 'artifacts/preview'},
  extraMetadata: {version:'0.9.0', releaseLabel:'0.9.0 試用版'},
  win: {...build.win, artifactName:'MyPad-HSPS-Preview-0.9.0-x64.exe'},
  extraResources: [],
  publish: null
};
