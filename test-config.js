// 测试配置加载
import { ConfigManager } from './src/utils/config.js';

const configManager = ConfigManager.getInstance();
const config = configManager.getConfig();

console.log('加载的配置:', config);
console.log('配置验证结果:', configManager.validateConfig()); 