<!-- 项目详情 -->
<template>
  <div class="project-detail-page">
    <div class="project-detail-info">
      <div class="project-detail__first-line">
        <div class="title-wp">
          <title-input
            ref="titleInput"
            :title="target.title"
            :haveAuth="getAuth('title')"
            tooltipText="编辑项目名称"
            placeholder="请输入项目名称"
            @submit="handleTitleUpdate"
          ></title-input>
          <div v-if="target.parentInfo" class="parent">
            <el-tooltip placement="top" :visible-arrow="false" :openDelay="600">
              <div slot="content">
                {{ target.parentInfo.parentTitle }}
              </div>
              <span @click="handleParentClick"> 父级：{{ target.parentInfo.parentTitle }} </span>
            </el-tooltip>
          </div>
        </div>
        <detail-status :project="target.project" :target="target" @updateDetail="$emit('updateDetail')"></detail-status>
      </div>
      <p class="project-key padding-lr30">项目编码：{{ project.projectKey }}</p>
      <div class="tags padding-lr30">
        <span :class="['tag', 'status', `${statusClass[target.status]}`]">
          {{ target.status }}
        </span>
        <icon v-show="target.permissionType === 1" type="auth-lock"></icon>
        <date-picker
          v-if="!(target && target.startTime)"
          unlink-panels
          v-model="projectTime"
          type="daterange"
          :clearable="false"
          range-separator="-"
          format="yyyy年MM月dd日"
          :picker-options="pickerOptions"
          start-placeholder="请选择开始时间"
          end-placeholder="请选择结束时间"
          :disabled="!getAuth('startTime')"
          @change="handleDatePickerChange"
          :prefixText="limitTime | getOverdueTime"
        >
        </date-picker>
        <date-range-picker
          v-else
          :class="getContent() == '-' ? '' : 'detail_notTime'"
          :startDisabled="target && target.startTime > 0"
          :disabled="!getAuth('startTime') || isCustomerPage"
          @input="handleDatePickerChange"
          v-model="projectTime"
          :prefixText="limitTime | getOverdueTime"
          :minStart="new Date()"
        ></date-range-picker>
        <person-horizontal
          v-if="target.assigner"
          isShowResigned
          :title="personTitle(1)"
          :person="target.assigner"
          :isCanChange="getAuth('assigner') && !isCustomerPage"
          @change="handleBossChange"
        ></person-horizontal>
        <person-horizontal
          v-else
          class="detail_notTime"
          isShowResigned
          :title="personTitle(1)"
          :person="notAssigner"
          :isCanChange="getAuth('assigner') && !isCustomerPage"
          @change="handleBossChange"
        ></person-horizontal>
        <template v-if="!isCustomerPage">
          <person-horizontal
            v-if="target.executor"
            isShowResigned
            :title="personTitle(2)"
            :person="target.executor"
            :isCanChange="getAuth('executor') && !isCustomerPage"
            @change="handleExecutorChange"
          ></person-horizontal>
          <person-horizontal
            v-else
            class="detail_notTime"
            isShowResigned
            :title="personTitle(2)"
            :person="notAssigner"
            :isCanChange="getAuth('executor') && !isCustomerPage"
            @change="handleExecutorChange"
          ></person-horizontal>
        </template>
        <!-- <span
					class="tag tag-added"
					v-for="(tag, index) in target.commonTags || []"
					:key="index"
				>
					{{ tag.tagName }}
					<icon
						v-if="getAuth('tags')"
						@click="handleTagDelete(tag)"
						type="input-close"
					></icon>
				</span> -->
        <!-- <el-popover
					v-if="getAuth('tags')"
					placement="bottom"
					trigger="click"
					:visible-arrow="false"
					popper-class="add-tag-popover"
					v-model="selectTagsShow"
				>
					<new-select-tags
						:show="selectTagsShow"
						:oid="target.oid"
						:currentTags="target.tags || []"
						@updataTags="$emit('updateDetail')"
					></new-select-tags>
					<div class="tag tag-add" slot="reference">
						<icon type="add"></icon>添加标签
					</div>
				</el-popover> -->
      </div>
      <detail-attributes :project="project" :target="target" @updateDetail="$emit('updateDetail')"></detail-attributes>
      <!-- 支撑工作 -->
      <div
        v-if="target.workSupports && target.workSupports.length"
        class="support-section"
        :class="{ 'has-more': hasMoreSupport && !showAllSupport }"
        ref="support"
      >
        <div class="support-label">支撑 ({{ target.workSupports.length }})</div>
        <div class="support-detail">
          <span v-for="(item, index) in target.workSupports" :key="index" @click="supportJump(item)">
            {{ handlerSupportLabel(item.workType) }}：{{ item.title }}
          </span>
        </div>
        <div class="operate" v-if="hasMoreSupport" @click="showAllSupport = !showAllSupport">
          <span>{{ !showAllSupport ? '展开' : '收起' }}</span>
          <icon :type="`blue-${!showAllSupport ? 'fold' : 'unfold'}`"></icon>
        </div>
      </div>
      <text-input
        style="margin-bottom: 24px"
        title="背景与价值主张"
        tooltipText="编辑背景与价值主张"
        :haveAuth="getAuth('description')"
        :value="target.description"
        @confirm="updateDescription"
      ></text-input>
      <!-- <div
				v-show="moreInfoFold"
				@click="moreInfoFold = !moreInfoFold"
				class="project-info-fold"
			>
				<span>更多信息</span>
				<icon type="blue-fold"></icon>
			</div>
			<div v-show="!moreInfoFold" class="fold-container">
				<cycle
					v-if="isPassed && target.reviewFrequency == '每月'"
					style="padding-left:30px;margin-top:20px;"
					:target="target"
					:isProject="true"
					entrance="detail"
					:isCanEdit="getAuth('reviewFrequency')"
					@change="$emit('updateDetail')"
				/>
			</div>
			<div
				v-show="!moreInfoFold"
				@click="moreInfoFold = !moreInfoFold"
				class="project-info-unfold"
			>
				<span>收起</span>
				<icon type="blue-unfold"></icon>
			</div> -->
      <!-- 项目方案 -->
      <!-- <detail-files :project="project" :target="target"></detail-files> -->
      <!-- 指标 -->
      <norm-list v-if="normList && normList.length" :list="normList" @clickItem="handleClickNorm"> </norm-list>
      <!-- 里程碑 isComplete传false，是因为项目结项状态的权限，后端在authList中已经判断了-->
      <milestone
        ref="milestone"
        v-if="target.oid"
        :target="target"
        :oid="target.oid"
        :auth="getAuth('children')"
        :isComplete="false"
        :isProjectManagement="Boolean(target.project)"
        :userList="getUsers(target)"
        @refreshOperationLog="refreshOperationLog"
        @updateDetail="$emit('updateDetail')"
      ></milestone>
      <!--项目月回顾 项目立项成功后才展示回顾-->
      <!-- <month-review
				v-if="target.oid && project.projectStatus >= 3"
				ref="monthReview"
				:oid="target.oid"
				:target="target"
				:auth="getAuth('review')"
				:isComplete="false"
				@refreshOperationLog="refreshOperationLog"
			></month-review> -->
      <!-- showReview -->
      <review v-if="showReview" :target="target" entrance="detail" @updateDetail="$emit('updateDetail')" />
      <objective-subs
        v-if="showSub"
        ref="itemList"
        :auth="getAuth('children')"
        :oid="target.oid"
        :target="target"
        :isComplete="false"
        :projectId="project.projectId"
      ></objective-subs>
      <!-- 动态 -->
      <operation-log
        ref="operationLog"
        v-if="target.oid"
        :targetId="target.oid"
        :projectId="project.projectId"
        :userList="getUsers(target)"
        :target="target"
        @showDifferent="showDifferent"
      ></operation-log>
    </div>
    <detail-actions
      :project="project"
      :target="target"
      @addNorm="handleNormAdd"
      @addMilestone="handleMilestoneAdd"
      @addComment="handleCommentAdd"
      @addReview="handleReviewAdd"
      @addSubs="handleSubsAdd"
      @updateDetail="$emit('updateDetail')"
      @refreshOperationLog="refreshOperationLog"
      @support="supportShow = true"
    ></detail-actions>
    <support-manage v-if="supportShow" :show.sync="supportShow" :target="target" @close="supportShow = false" />
  </div>
</template>

<script>
  import './detail.scss';
  import projectHttp from '@/api/project';
  import addHttp from '@/api/create';
  import { getMeasureList } from '@/api/measure';
  import detailStatus from './detail-status';
  import detailActions from './detail-actions';
  // import detailFiles from "./detail-files";
  import detailAttributes from './detail-attributes';
  // import monthReview from "./month-review";
  // import newSelectTags from "@/views/objectives/detail-base/new-select-tags";
  import objectiveSubs from '@/components/objective-subs-2.0';
  import milestone from '@/views/objectives/detail-base/milestone';
  import normList from '@/views/objectives/detail-base/norm-list';
  import operationLog from '@/views/objectives/detail-base/operation-log';
  import { ProjectStatus, ProjectStatusClass, UpdateType } from '@/constant/enum';
  import { getDateStartTimestamp, getDateEndTimestamp } from '@/utils';
  // import { MapReviewRemind, MapReviewFrequency } from "@/constant/enum";
  import showNormDialog from '@/components/objective-norm-dialog/showNormDialog';
  import showNormDetailDialog from '@/components/objective-norm-detail-dialog/showNormDetailDialog';
  import showEditExplain from '@/components/edit-explain/showEditExplain';
  import DateRangePicker from '@/components/common/date-range-picker';
  import datePicker from '@/components/common/date-picker';
  import supportManage from '@/components/support-manage';
  import { mapState } from 'vuex';
  // import cycle from "@/components/new-review-cycle";
  import review from '@/components/detail-review-module';
  export default {
    props: {
      target: Object, // 项目数据
    },
    components: {
      detailStatus,
      detailActions,
      // detailFiles,
      // newSelectTags,
      detailAttributes,
      // monthReview,
      objectiveSubs,
      operationLog,
      milestone,
      normList,
      // reviewCycle,
      // beneficiaryMode,
      DateRangePicker,
      datePicker,
      supportManage,
      // cycle,
      review,
    },
    data() {
      return {
        project: {}, // 目标中项目特有的数据
        projectTime: [], // 项目时间
        selectTagsShow: false, // 新增标签展示控制
        moreInfoFold: true, // 项目信息是否折叠
        normList: [], // 指标列表
        beneficiaryModeList: [], //相关方
        projectStatus: ProjectStatus, // 项目状态
        statusClass: ProjectStatusClass, // 项目状态对应的class
        currentUser: '', // 当前用户工号
        limitTime: {}, // 项目时间前的状态相关数据
        pickerOptions: {
          disabledDate: (time) => {
            return time.getTime() < getDateStartTimestamp(new Date());
          },
        },
        notAssigner: {
          account: '',
          userName: '未添加',
        },
        supportShow: false,
        hasMoreSupport: false, // 是否有更多行支撑工作
        showAllSupport: true,
      };
    },
    created() {
      this.$getCurrentUser().then((account) => {
        this.currentUser = account;
      });
    },
    watch: {
      target() {
        this.initData();
        if (this.target.oid) {
          this.getMeasureList();
        }
        this.beneficiaryModeList = [];
        if (this.getAuth('beneficiary')) {
          this.initBeneficiary(this.target);
        }
        // 项目时间前展示的状态的接口请求（暂时没有梳理项目哪些修改会影响该接口数据，所以放在项目数据变化后更新，待进一步优化）
        this.getLimitTime();
      },
      refreshDetail(val) {
        if (val) {
          this.$emit('updateDetail');
          this.$store.commit('app/setRefreshDetail', false);
        }
      },
    },
    computed: {
      ...mapState('app', ['refreshDetail']),
      // 是否显示子项目模块
      showSub() {
        if (this.target.oid) {
          // 客户类项目待立项 立项审核中 立项审核不通过 不显示子项目
          const projectStatus = this.target?.project?.projectStatus;
          return !(this.isCustomerPage && [0, 1, 2].includes(Number(projectStatus)));
        } else {
          return true;
        }
      },
      // 用户角色名称
      personTitle() {
        return (type) => {
          if (type === 1) {
            return `${this.isCustomerPage ? `${this.isCustomerChildProject ? '子' : ''}PE` : '项目BOSS'}`;
          } else if (type === 2) {
            return `${this.isCustomerPage ? `${this.isCustomerChildProject ? '子' : ''}PM` : '项目负责人'}`;
          }
        };
      },
      // 客户类
      isCustomerPage() {
        return this.target?.project?.projectCategory === '客户类';
      },
      // 是否是客户类子项目
      isCustomerChildProject() {
        return this.isCustomerPage && this.target?.project?.customerStatus == 2;
      },
      /**
       * 获取编辑权限
       * 项目的各项是否有编辑权限，通过返回的authList中是否有对应的字段来判断
       * 注意：不要前端自己通过‘当前用户身份’和‘项目状态’来判断
       */
      getAuth() {
        return (key) => {
          return (this.target.authList || []).includes(key);
        };
      },
      // 是否是安全模式
      isAuthMode() {
        return (key) => {
          const safeManageList = this.target.safeManageList || [];
          return safeManageList.includes(key);
        };
      },
      // 是否立项成功
      isPassed() {
        return this.target?.project?.projectStatus >= 3;
      },
      // 是否显示项目编码
      showProjectKey() {
        // 非工程工建 立项成功，或者 工程工建 预立项成功之后都显示
        return this.isPassed || ((this.project.projectCategory === '工程类' || this.project.projectCategory === '工建类') && !this.project.prepare);
      },
      showReview() {
        const projectStatus = this.target?.project?.projectStatus;
        return projectStatus >= 3;
      },
    },
    methods: {
      // 打开父项目
      handleParentClick() {
        if (this.target.parentInfo && this.target.parentInfo.canView) {
          this.$emit('openSubTarget', {
            oid: this.target.parentInfo.parentId,
            title: this.target.parentInfo.parentTitle,
            workType: this.target.parentInfo.workType,
          });
        }
      },
      handlerSupportLabel(workType) {
        const obj = {
          0: '全部',
          1: '目标',
          2: '项目',
          3: '专项决议',
          4: '重点工作',
          5: '中台任务',
        };
        return obj[workType];
      },
      supportJump(item) {
        this.$store.commit('app/setOpenNewObject', item);
      },
      // 项目时间前展示的状态的接口请求
      getLimitTime() {
        if (!(this.target && this.target.oid)) return;
        addHttp.getReviewTime(this.target.oid).then((res) => {
          if (res.content) {
            // getOverdueTime方法需要一下数据
            this.limitTime = {
              ...res.content,
              oid: this.target.oid,
              status: this.target.status,
              workType: this.target.workType,
              projectStatus: this.target.project && this.target.project.projectStatus,
            };
          }
        });
      },
      showDifferent(obj) {
        let find = undefined;
        switch (obj.type) {
          case 'milestone':
            if (this.$refs.milestone) {
              const list = this.$refs.milestone.list;
              find = list.find((row) => row.mid == obj.id);
              if (find) {
                this.$refs.milestone.handleClickItem(find);
              } else {
                this.$message({
                  message: '未找到当前里程碑id！',
                  type: 'warning',
                });
              }
            }
            break;
          case 'norm':
            find = this.normList.find((row) => row.measureId == obj.id);
            if (find) {
              this.handleClickNorm(find);
            } else {
              this.$message({
                message: '未找到当前指标id',
                type: 'warning',
              });
            }
            break;
          case 'review':
            this.$refs.monthReview && this.$refs.monthReview.handleMoreClick(obj.id);
            break;
        }
      },
      getUsers(target) {
        const pmo1 = this.target.project?.pmoUserInfo?.pmo1UserInfo || [];
        const pmo2 = this.target.project?.pmoUserInfo?.pmo2UserInfo || [];
        return [target.assigner, target.executor, ...(target.followUpUsers || []), ...(target.attentionUsers || []), ...pmo1, ...pmo2];
      },
      getContent() {
        if (this.projectTime[0] || this.projectTime[1]) {
          return '-';
        }
        return '未选择';
      },
      // 初始化数据
      initData() {
        this.target.commonTags = (this.target.tags || []).filter((item) => {
          return item.tagType !== 29 && item.tagType !== 28;
        });
        const project = this.target.project;
        this.project = project; // 避免应用时，嵌套太深

        if (this.target.startTime || this.target.finishTimePlan) {
          // 项目开始时间
          this.projectTime = [new Date(this.target.startTime), new Date(this.target.finishTimePlan)];
        }

        this.$nextTick(() => {
          // 内容是否超过一行高度
          if (this.$refs.support?.offsetHeight > 42) {
            this.hasMoreSupport = true;
            this.showAllSupport = false;
          }
        });
      },
      // 初始化相关方
      initBeneficiary(val) {
        this.beneficiaryModeList = val.beneficiarys || [];
      },
      // 添加工作分解
      handleSubsAdd() {
        this.$refs.itemList.handleCreateInputFocus();
      },
      // 添加月回顾
      handleReviewAdd() {
        this.$refs.monthReview.handleAddClick();
      },
      // 添加评论
      handleCommentAdd() {
        this.$refs.operationLog.addComment();
      },
      // 刷新动态
      refreshOperationLog() {
        this.$refs.operationLog.refresh();
      },
      // 添加里程碑
      handleMilestoneAdd() {
        this.$refs.milestone.handleAddClick();
      },
      // 点击指标查看详情
      handleClickNorm(norm) {
        showNormDetailDialog({
          visible: true,
          normItem: norm,
          editAuth: this.getAuth('measure'),
          updateNorm: () => {
            // 编辑指标回调
            showNormDialog({
              visible: true,
              normItem: norm,
              onSubmit: (result) => {
                norm = Object.assign(norm, result);
                this.getMeasureList(norm);
                this.$refs.milestone && this.$refs.milestone.getMilestoneList();
              },
            });
          },
          onDelete: () => {
            // 删除指标回调
            this.getMeasureList();
            this.refreshOperationLog();
          },
          onOpen: ({ type, id }) => {
            if (type === 1) {
              // 里程碑
              this.$refs.milestone.handleClickItem({ mid: id });
            } else if (type === 2) {
              // 回顾
              // 项目月回顾暂时没有绑定指标
              // this.$refs.review.handleMoreClick(id);
            }
          },
          addMilestone: () => {
            this.$refs.milestone.handleAddClick();
          },
        });
      },
      // 根据oid，获取指标列表
      getMeasureList(obj) {
        getMeasureList(this.target.oid).then((res) => {
          res = res.content || [];
          this.normList = res.filter((item) => {
            return !item.deleteFlag;
          });
          if (obj) {
            const find = this.normList.find((row) => {
              return row.measureId == obj.measureId && row.title == obj.title;
            });
            obj.value = find && find.value;
          }
        });
      },
      // 添加指标
      handleNormAdd() {
        showNormDialog({
          visible: true,
          normItem: null,
          bNormAuth: this.target.checkFlag,
          onSubmit: () => {
            this.getMeasureList();
            this.refreshOperationLog();
          },
        });
      },
      // 项目成员修改接口
      handleAttentionUsersUpdate(userList) {
        const param = {
          attentionUsers: userList,
          updateType: UpdateType.attentionUsers,
        };
        if (!this.isAuthMode('attentionUsers')) {
          this.updateProject(param).then(() => {
            this.$emit('updateDetail');
          });
          return;
        }
        showEditExplain({
          title: '项目成员',
          target: this.target,
          project: this.project,
          onSubmit: (updateReason) => {
            param.updateReason = updateReason;
            this.updateProject(param, true).then(() => {
              this.$emit('updateDetail');
            });
          },
        });
      },
      // 更新背景与价值主张
      updateDescription(newValue) {
        const param = {
          description: newValue,
          updateType: UpdateType.description,
        };
        if (!this.isAuthMode('description')) {
          this.updateProject(param).then(() => {
            this.target.description = newValue;
          });
          return;
        }
        showEditExplain({
          title: '项目背景与价值主张',
          target: this.target,
          project: this.project,
          onSubmit: (updateReason) => {
            param.updateReason = updateReason;
            this.updateProject(param, true).then(() => {
              this.$emit('updateDetail');
            });
          },
        });
      },
      // 标签删除
      handleTagDelete(tag) {
        addHttp.removeTags(this.target.oid, tag.tagId, tag.tagType).then((res) => {
          if (res.content && res.content.result) {
            this.$message({
              message: '修改成功',
              type: 'success',
              duration: 1000,
            });
            this.$emit('updateDetail');
          }
        });
      },
      // 修改项目负责人
      handleExecutorChange(user) {
        if (user.account === (this.target.executor && this.target.executor.account)) {
          return;
        }
        const param = {
          executor: user,
          updateType: UpdateType.executor,
        };
        if (!this.isAuthMode('executor')) {
          this.updateProject(param).then(() => {
            this.$emit('updateDetail');
          });
          return;
        }
        showEditExplain({
          title: '项目负责人',
          target: this.target,
          project: this.project,
          onSubmit: (updateReason) => {
            param.updateReason = updateReason;
            this.updateProject(param, true).then(() => {
              this.$emit('updateDetail');
            });
          },
        });
      },
      // 修改项目boss
      handleBossChange(user) {
        const param = {
          assigner: user,
          updateType: UpdateType.assigner,
        };
        if (this.isAuthMode('assigner')) {
          showEditExplain({
            title: `${this.isCustomerPage ? 'PE' : '项目BOSS'}`,
            target: this.target,
            project: this.project,
            onSubmit: (updateReason) => {
              param.updateReason = updateReason;
              this.updateProject(param, true).then(() => {
                this.$emit('updateDetail');
              });
            },
          });
        } else {
          this.updateProject(param).then(() => {
            this.$emit('updateDetail');
          });
        }
      },
      // 更新项目时间
      handleDatePickerChange(val) {
        const param = {
          startTime: getDateStartTimestamp(val[0]) || 0,
          finishTimePlan: getDateEndTimestamp(val[1]) || 0,
          updateType: UpdateType.time,
        };
        if (!this.isAuthMode('startTime')) {
          this.updateProject(param).then(() => {
            this.$emit('updateDetail');
          });
          return;
        }
        showEditExplain({
          title: '项目时间',
          target: this.target,
          project: this.project,
          onSubmit: (updateReason) => {
            param.updateReason = updateReason;
            this.updateProject(param, true).then(() => {
              this.$emit('updateDetail');
            });
          },
        });
      },
      // 更新项目名称
      handleTitleUpdate(newValue) {
        if (newValue === this.target.title) return;
        const param = {
          title: newValue,
          updateType: UpdateType.title,
        };
        if (!this.isAuthMode('title')) {
          this.updateProject(param).then(() => {
            this.$emit('updateDetail');
          });
          return;
        }
        showEditExplain({
          title: '项目名称',
          target: this.target,
          project: this.project,
          onSubmit: (updateReason) => {
            param.updateReason = updateReason;
            this.updateProject(param, true).then(() => {
              this.$emit('updateDetail');
            });
          },
        });
      },
      /**
       * 项目更新接口
       * @param {object} params - 除去oid之外的更新参数
       * @param {boolean} isSafetyMode - 是否是安全模式下的修改，主要用来区分提示
       */
      updateProject(params, isSafetyMode) {
        const data = {
          ...params,
          oid: this.target.oid,
        };
        return projectHttp
          .updateProject(data)
          .then((res) => {
            if (res.content && res.content.result) {
              const tips = isSafetyMode ? '申请提交成功' : '修改成功';
              this.$message({
                message: tips,
                type: 'success',
                duration: 1000,
              });
            }
          })
          .catch(() => {});
      },
    },
  };
</script>

<style lang="scss">
  .add-tag-popover.el-popover {
    padding: 0 !important;
  }

  .project-detail-page {
    .el-input__inner {
      height: 34px;
      background: #f4f6fa;
      border-radius: 8px;
      border: none;
      font-family: PingFangSC-Medium;
      font-size: 18px;
      color: #020f22;
      letter-spacing: 0;
      line-height: 18px;

      &::-webkit-input-placeholder {
        color: #7e8388;
      }
    }

    .date-range-picker {
      height: 30px;
      margin: 0 10px 10px 0;
    }

    .el-select .el-input__inner {
      height: 30px !important;
      font-size: 14px;
      color: #020f22;
      font-family: PingFangSC-Regular;
    }

    .el-icon-arrow-up:before {
      content: '';
      background: url('~@/assets/common/arrow_up.svg') no-repeat center;
      background-size: 10px 6px;
      position: absolute;
      width: 100%;
      height: 100%;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
    }

    .el-select .el-input .el-select__caret {
      line-height: 30px;
    }

    .el-textarea__inner {
      padding: 14px 8px;
      font-size: 14px;
      color: #020f22;
      letter-spacing: 0;
      line-height: 20px;
      resize: none;
      background: #f4f6fa;
      border-radius: 8px;
      border: none;

      &::-webkit-input-placeholder {
        color: #a4abb0;
      }
    }
    .detail_notTime {
      /deep/ .el-range-input {
        width: 0px;
      }
      /deep/ .el-range-separator {
        width: 42px;
        font-size: 14px;
        color: #7e8388;
      }
      /deep/ .name {
        color: #7e8388;
      }
    }
  }
</style>
