import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  YApiConfig,
  YApiResponse,
  YApiProject,
  YApiInterface,
  YApiCategory,
  ProjectListParams,
  InterfaceListParams,
  CreateInterfaceParams,
  UpdateInterfaceParams,
  CreateCategoryParams,
  TestInterfaceParams
} from '../types';

export class YApiClient {
  private client: AxiosInstance;
  private config: YApiConfig;

  constructor(config: YApiConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // 添加请求拦截器
    this.client.interceptors.request.use(
      (config) => {
        const { token, uid } = this.config;
        if (token && uid) {
          config.headers['Cookie'] = `_yapi_token=${token}; _yapi_uid=${uid}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // 添加响应拦截器
    this.client.interceptors.response.use(
      (response: AxiosResponse<YApiResponse>) => {
        if (response.data.errcode !== 0) {
          throw new Error(`YApi API错误: ${response.data.errmsg}`);
        }
        return response;
      },
      (error) => {
        if (error.response) {
          throw new Error(`HTTP错误 ${error.response.status}: ${error.response.data?.errmsg || error.message}`);
        } else if (error.request) {
          throw new Error('网络连接错误，请检查YApi服务器地址');
        } else {
          throw new Error(`请求错误: ${error.message}`);
        }
      }
    );
  }

  // 私有方法：确保登录状态
  private async ensureLogin(): Promise<void> {
    // 如果已经有token和uid，则不需要重新登录
    if (this.config.token && this.config.uid) {
      return;
    }

    // 如果没有配置用户名和密码，抛出错误
    if (!this.config.username || !this.config.password) {
      throw new Error('请先配置用户名和密码，或提供有效的token和uid');
    }

    // 执行登录
    await this.login(this.config.username, this.config.password);
  }

  // 项目相关方法
  async getProjectList(params: ProjectListParams = {}): Promise<YApiProject[]> {
    await this.ensureLogin();
    const response = await this.client.get('/api/project/list', { params });
    return response.data.data;
  }

  async getProjectInfo(projectId: number): Promise<YApiProject> {
    await this.ensureLogin();
    const response = await this.client.get(`/api/project/get`, {
      params: { id: projectId }
    });
    return response.data.data;
  }

  // 接口相关方法
  async getInterfaceList(params: InterfaceListParams): Promise<YApiInterface[]> {
    await this.ensureLogin();
    // 如果catid存在，则project_id必须为undefined，不然查的是全部
    if (params.catid) {
      params.project_id = undefined;
    }
    const response = await this.client.get('/api/interface/list', { params });
    return response.data.data;
  }

  async getInterfaceDetail(interfaceId: number): Promise<YApiInterface> {
    await this.ensureLogin();
    const response = await this.client.get(`/api/interface/get`, {
      params: { id: interfaceId }
    });
    return response.data.data;
  }

  async createInterface(params: CreateInterfaceParams): Promise<YApiInterface> {
    await this.ensureLogin();
    const response = await this.client.post('/api/interface/add', params);
    return response.data.data;
  }

  async updateInterface(params: UpdateInterfaceParams): Promise<YApiInterface> {
    await this.ensureLogin();
    const { interface_id, ...updateData } = params;
    const response = await this.client.post('/api/interface/up', {
      id: interface_id,
      ...updateData
    });
    return response.data.data;
  }

  async deleteInterface(interfaceId: number): Promise<void> {
    await this.ensureLogin();
    await this.client.post('/api/interface/del', { id: interfaceId });
  }

  async runInterfaceTest(params: TestInterfaceParams): Promise<any> {
    await this.ensureLogin();
    const response = await this.client.post('/api/interface/run', params);
    return response.data.data;
  }

  // 分类相关方法
  async getInterfaceCategories(projectId: number): Promise<YApiCategory[]> {
    await this.ensureLogin();
    const response = await this.client.get('/api/interface/getCatMenu', {
      params: { project_id: projectId }
    });
    return response.data.data;
  }

  async createInterfaceCategory(params: CreateCategoryParams): Promise<YApiCategory> {
    await this.ensureLogin();
    const response = await this.client.post('/api/interface/add_cat', params);
    return response.data.data;
  }

  // 认证相关方法
  async login(username: string, password: string): Promise<{ token: string }> {
    if (this.config.token && this.config.uid) {
      return { token: this.config.token };
    }

    const response = await this.client.post('/api/user/login', {
      email: username,
      password: password
    });
    this.config.token = response.headers['set-cookie']?.find((cookie: string) => cookie.includes('_yapi_token'))?.split('=')[1];
    this.config.uid = response.data.data.uid;
    return { token: this.config.token || '' };
  }

  // 工具方法
  async testConnection(): Promise<boolean> {
    try {
      await this.ensureLogin();
      await this.client.get('/api/project/list', { params: { limit: 1 } });
      return true;
    } catch (error) {
      return false;
    }
  }
} 