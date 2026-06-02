import { beforeAll, vi } from 'vitest'

class MockIDBRequest {
  result: any = undefined
  error: any = null
  onsuccess: ((event: any) => void) | null = null
  onerror: ((event: any) => void) | null = null
  oncomplete: ((event: any) => void) | null = null
  onupgradeneeded: ((event: any) => void) | null = null
  readyState = 'pending'

  addEventListener(type: string, listener: (event: any) => void): void {
    if (type === 'success') {
      this.onsuccess = listener
    } else if (type === 'error') {
      this.onerror = listener
    }
  }

  removeEventListener(type: string, listener: (event: any) => void): void {}

  dispatchEvent(event: any): boolean {
    if (event.type === 'success' && this.onsuccess) {
      this.onsuccess(event)
      return true
    }
    if (event.type === 'error' && this.onerror) {
      this.onerror(event)
      return true
    }
    return false
  }

  then<TResult1 = any, TResult2 = any>(
    onfulfilled?: ((value: any) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return Promise.resolve(this.result).then(onfulfilled, onrejected)
  }

  catch<TResult = never>(
    onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | null
  ): Promise<any> {
    return Promise.reject(this.error).catch(onrejected)
  }
}

class MockIDBObjectStore {
  name: string = ''
  keyPath: any = null
  indexNames: string[] = []
  transaction: MockIDBTransaction = {} as MockIDBTransaction
  autoIncrement: boolean = false

  createIndex(name: string, keyPath: string | string[], options?: any): any {
    return {}
  }

  add(value: any, key?: any): MockIDBRequest {
    return new MockIDBRequest()
  }

  put(value: any, key?: any): MockIDBRequest {
    return new MockIDBRequest()
  }

  get(key: any): MockIDBRequest {
    return new MockIDBRequest()
  }

  getAll(query?: any): MockIDBRequest {
    return new MockIDBRequest()
  }

  delete(key: any): MockIDBRequest {
    return new MockIDBRequest()
  }

  clear(): MockIDBRequest {
    return new MockIDBRequest()
  }

  count(query?: any): MockIDBRequest {
    return new MockIDBRequest()
  }

  openCursor(query?: any, direction?: string): MockIDBRequest {
    return new MockIDBRequest()
  }

  index(name: string): any {
    return {}
  }
}

class MockIDBDatabase {
  name: string
  version: number
  objectStoreNames: string[] = []
  onabort: ((event: any) => void) | null = null
  onclose: ((event: any) => void) | null = null
  onerror: ((event: any) => void) | null = null
  onversionchange: ((event: any) => void) | null = null

  constructor(name: string, version: number) {
    this.name = name
    this.version = version
  }

  createObjectStore(name: string, options?: any): MockIDBObjectStore {
    const store = new MockIDBObjectStore()
    store.name = name
    store.keyPath = options?.keyPath
    store.autoIncrement = options?.autoIncrement || false
    return store
  }

  transaction(storeNames: string | string[], mode?: string): MockIDBTransaction {
    return new MockIDBTransaction()
  }

  close(): void {}
  deleteObjectStore(): void {}
}

class MockIDBTransaction {
  mode: string = 'readonly'
  oncomplete: ((event: any) => void) | null = null
  onerror: ((event: any) => void) | null = null
  onabort: ((event: any) => void) | null = null
  objectStoreNames: string[] = []

  objectStore(name: string): MockIDBObjectStore {
    return new MockIDBObjectStore()
  }

  commit(): void {}
  abort(): void {}
}

const mockIndexedDB = {
  open: vi.fn((name: string, version: number) => {
    const request = new MockIDBRequest()
    request.result = new MockIDBDatabase(name, version)

    setTimeout(() => {
      if (request.onsuccess) {
        request.onsuccess({ target: request })
      }
    }, 0)

    return request
  }),
  deleteDatabase: vi.fn((name: string) => {
    const request = new MockIDBRequest()
    request.result = undefined

    setTimeout(() => {
      if (request.onsuccess) {
        request.onsuccess({ target: request })
      }
    }, 0)

    return request
  }),
  cmp: vi.fn(() => 0)
}

beforeAll(() => {
  global.indexedDB = mockIndexedDB as any
  global.IDBRequest = MockIDBRequest as any
  global.IDBDatabase = MockIDBDatabase as any
  global.IDBTransaction = MockIDBTransaction as any
  global.IDBObjectStore = MockIDBObjectStore as any
  global.IDBIndex = {} as any
  global.IDBCursor = {} as any
  global.IDBKeyRange = {} as any
})