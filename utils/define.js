/* process.env.NODE_ENV设置生产环境模式 */
/*JAVA app.java.jnpfsoft.com  NET dotnet.jnpfsoft.com*/
// #ifndef MP
const baseURL = "http://192.168.31.208:40000" // 接口前缀
const define = {
	baseURL: baseURL,
	webSocketUrl: "ws://192.168.31.208:40000/api/message/websocket",
	comUploadUrl: baseURL + '/api/file/Uploader/',
	timeout: process.env.NODE_ENV === 'production' ? 1000000 : 1000000,
	report: baseURL + '/Report'
}
// #endif

// #ifdef MP
const baseURL = "http://192.168.31.208:40000" // 接口前缀
const define = {
	baseURL: baseURL,
	webSocketUrl: "ws://192.168.31.208:40000/api/message/websocket",
	comUploadUrl: baseURL + '/api/file/Uploader/',
	timeout: process.env.NODE_ENV === 'production' ? 1000000 : 1000000,
	report: baseURL + '/Report'
}
// #endif
export default define
