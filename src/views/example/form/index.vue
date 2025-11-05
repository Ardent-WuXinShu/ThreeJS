<template>
  <div class="form-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>表单示例</span>
        </div>
      </template>
      <el-form :model="form" label-width="100px" style="max-width: 600px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="form.gender">
            <el-radio label="male">男</el-radio>
            <el-radio label="female">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="爱好">
          <el-checkbox-group v-model="form.hobbies">
            <el-checkbox label="reading">阅读</el-checkbox>
            <el-checkbox label="music">音乐</el-checkbox>
            <el-checkbox label="sports">运动</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="城市">
          <el-select v-model="form.city" placeholder="请选择城市">
            <el-option label="北京" value="beijing" />
            <el-option label="上海" value="shanghai" />
            <el-option label="广州" value="guangzhou" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.desc" type="textarea" :rows="4" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmit">提交</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const form = ref({
  username: '',
  password: '',
  gender: '',
  hobbies: [],
  city: '',
  desc: ''
})

const handleSubmit = () => {
  ElMessage.success('提交成功')
  console.log(form.value)
}

const handleReset = () => {
  form.value = {
    username: '',
    password: '',
    gender: '',
    hobbies: [],
    city: '',
    desc: ''
  }
}
</script>

<style scoped>
.form-container {
  padding: 0;
}

.card-header {
  font-size: 18px;
  font-weight: 600;
}
</style>

