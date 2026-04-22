<template>
    <view class="jnpf-wrap jnpf-wrap-form">
        <u-form :model="dataForm" :rules="rules" ref="dataForm" :errorType="['toast']"
                label-position="left" label-align="right" :label-width="labelwidth" class="jnpf-form">
			<u-form-item>
				<jnpf-text  :style='{"width":"100%"}'
 :textStyle='{"color":"#000000","font-weight":"normal","text-decoration":"none","font-size":16,"line-height":32,"font-style":"normal","text-align":"left"}' value="一. 通用报价需求信息">
				</jnpf-text>
			</u-form-item>
            <view class="jnpf-card">
			<view class="jnpf-card-cap u-line-1">1. 商务信息</view>
			<u-form-item  label="客户名称" 
 prop="customerName"  required>
				<u-input v-model="dataForm.customerName"
 placeholder="请输入" :maxlength="128" :style='{"width":"100%"}'>
				</u-input>
			</u-form-item>
			<u-form-item  label="报价条款" 
 prop="quotationTerms"  required>
				<jnpf-select v-model="dataForm.quotationTerms"
 placeholder="请选择"  :props="quotationTermsProps" :options="quotationTermsOptions" :style='{"width":"100%"}'>
				</jnpf-select>
			</u-form-item>
			<u-form-item  label="交货地点" 
 prop="deliveryLocation" >
				<u-input v-model="dataForm.deliveryLocation"
 placeholder="请输入" :maxlength="255" :style='{"width":"100%"}'>
				</u-input>
			</u-form-item>
			</view>
        </u-form>
        <view class="buttom-actions">
            <u-button class="buttom-btn" @click="resetForm">重置</u-button>
            <u-button class="buttom-btn" type="primary" @click="submitForm" :loading="btnLoading">保存</u-button>
        </view>
    </view>
</template>

<script>
    import {
        getDictionaryDataSelector,
		getDataInterfaceRes
    } from '@/api/common'
    import request from '@/utils/request'
    export default {
        data(){
            return{
                btnLoading: false,
                text: '提示：测试文本',
				setting: {},
				dataForm:{
					id:"",
					flowId: '',
					customerName : '',
					quotationTerms : "",
					deliveryLocation : '',
				},
				rules:{
					customerName: [
						{
							required: true,
							message: '请输入',
						},
					],
					quotationTerms: [
						{
							required: true,
							message: '请选择',
						},
					],
				},
				quotationTermsOptions:[],
				quotationTermsProps:{"label":"fullName","value":"enCode"},
                labelwidth:100*1.5,
                ruleList:{
                },
            }
        },
        onLoad(option) {
            this.selfInit()
            this.dataAll()
            this.initData()
        },
        onReady() {
            this.$refs.dataForm.setRules(this.rules);
        },
        watch:{
        	dataForm: {
				handler(val, oldVal) {
				},
				deep: true
			}
        },
        methods:{
            init(data) {
                this.setting = data || {}
                this.dataAll()
                this.$nextTick(() => {
                    if (this.$refs.dataForm) {
                        this.$refs.dataForm.setRules(this.rules)
                        this.$refs.dataForm.resetFields()
                    }
                    if (!data) return
                    this.dataForm.id = data.id || ''
                    this.dataForm.flowId = data.flowId || ''
                    if (data.id) {
                        if (data.draftData) {
                            this.dataInfo(data.draftData)
                            return
                        }
                        this.getInfo(data.id).then(res => {
                            this.dataInfo(res.data || {})
                        }).catch(() => {})
                    } else {
                        this.selfInit()
                    }
                })
            },
            submit(eventType) {
                this.$refs.dataForm.validate(valid => {
                    if (!valid) return
                    const childRuleMsg = this.checkChildRule()
                    if (childRuleMsg) return this.$u.toast(`${childRuleMsg}不能为空`)
                    this.$emit('eventReceiver', this.dataList(), eventType)
                })
            },
        	checkChildRule() {
				let title = [];
				for (let k in this.ruleList) {
					let num = k.split("-");
					let childKey = num[0];
					num.forEach((model, i) => {
						if (i == 1) {
							let childData = this.dataForm[childKey]
							childData.forEach((child, i) => {
								if (child[model] instanceof Array) {
									if (child[model].length == 0) {
										title.push(this.ruleList[k])
									}
								} else {
									if (!child[model]) {
										title.push(this.ruleList[k])
									}
								}
							})
						}
					})
				}
				if (title.length > 0) {
					return title[0]
				}
			},
			resetForm(){
				this.$refs.dataForm.resetFields()
				this.selfInit()
			},
			dataAll(){
			    this.getquotationTermsOptions()
			},
            getquotationTermsOptions() {
                getDictionaryDataSelector('618744809665855685').then(res => {
                    this.quotationTermsOptions = res.data.list
                })
            },
            initData(){
            },
            submitForm(){
                var _data =this.dataList()
                this.$refs.dataForm.validate(valid => {
                    if (!valid) return
                    const childRuleMsg = this.checkChildRule()
                    if (childRuleMsg) return this.$u.toast(childRuleMsg)
                    this.btnLoading = true
                    if (this.dataForm.id) {
                        request({
                            url: '/api/cimc/Cimc_req_tank/' + this.dataForm.id,
                            method: 'put',
                            data: _data,
                        }).then(res => {
                            uni.showToast({
                                title: res.msg,
                                complete: () => {
                                    setTimeout(() => {
                                        this.btnLoading = false
                                        uni.$emit('refresh')
                                        uni.navigateBack()
                                    }, 1500)
                                }
                            })
                        })
                    }else {
                        request({
                            url: '/api/cimc/Cimc_req_tank/',
                            method: 'post',
                            data: _data,
                        }).then(res => {
                            uni.showToast({
                                title: res.msg,
                                complete: () => {
                                    setTimeout(() => {
                                        this.btnLoading = false
                                        uni.$emit('refresh')
                                        uni.navigateBack()
                                    }, 1500)
                                }
                            })
                        })
                    }
                });
            },
            selfInit() {
                this.$store.commit('base/UPDATE_RELATION_DATA', {})
            },
            getInfo(id) {
                return request({
                    url: '/api/cimc/Cimc_req_tank/' + id,
                    method: 'get',
                    options: {
                        load: false
                    }
                })
            },
			dataList(){
				var _data = JSON.parse(JSON.stringify(this.dataForm));
				return _data;
			},
			dataInfo(dataAll){
				let _dataAll =dataAll
		                this.dataForm = {
		                    ...this.dataForm,
		                    ..._dataAll
		                }
			},
        },
    }

</script>
