import { YApiConfig } from '../types';
import { readFileSync, existsSync } from 'fs';
import path, { join } from 'path';

export class ConfigManager {
  private static instance: ConfigManager;
  private config: YApiConfig;

  private constructor() {
    this.config = this.loadConfig();
  }

  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  private loadConfig(): YApiConfig {
    let config: YApiConfig = {
      baseUrl: undefined,
      username: undefined,
      password: undefined,
      token: undefined,
      uid: undefined,
    };

    // 从环境变量获取配置文件路径
    const homeDir = process.env.HOME || process.env.USERPROFILE;
    if (!homeDir) {
      console.error('无法获取用户主目录');
      return config;
    }

    const mcpConfigPath = path.join(homeDir, '.cursor', 'mcp.json');
    // 尝试从配置文件读取yapi-mcp-server配置
    try {
      if (existsSync(mcpConfigPath)) {
        const configContent = readFileSync(mcpConfigPath, 'utf-8');
        const mcpConfig = JSON.parse(configContent);
        // 查找yapi-mcp-server配置
        if (mcpConfig.mcpServers) {
          const yapiServer = mcpConfig.mcpServers['yapi-mcp-server']

          if (yapiServer && yapiServer.env) {
            config = {
              baseUrl: yapiServer.env.YAPI_BASE_URL || config.baseUrl,
              username: yapiServer.env.YAPI_USERNAME || undefined,
              password: yapiServer.env.YAPI_PASSWORD || undefined,
              token: undefined,
              uid: undefined,
            };
          }
        }
      }
    } catch (error) {
      console.warn('无法读取MCP配置文件:', error);
    }

    return config;
  }

  public getConfig(): YApiConfig {
    return this.config;
  }

  public updateConfig(newConfig: Partial<YApiConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  public validateConfig(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.config.baseUrl) {
      errors.push('YAPI_BASE_URL 环境变量未设置');
    }

    if (!this.config.password && !this.config.username) {
      errors.push('YAPI_USERNAME 和 YAPI_PASSWORD 环境变量是必需的');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
} 

export const configManager = ConfigManager.getInstance();
