import React from 'react'
import { styled } from '@mui/material/styles'
import classNames from 'classnames'

import { Modal as MaterialModal, ModalProps as MaterialModalProps } from '@mui/material'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'

import ClearIcon from '@mui/icons-material/Clear'
import BackIcon from '@mui/icons-material/ArrowBack'

import IconButton from '../Icon/IconButton'

import { IModalProps } from './Modal.d'

const PREFIX = 'Modal'

const classes = {
  root: `${PREFIX}root`,
  windowed: `${PREFIX}windowed`,
  title: `${PREFIX}title`,
  header: `${PREFIX}header`,
  headerBorder: `${PREFIX}headerBorder`,
  actions: `${PREFIX}actions`,
  content: `${PREFIX}content`,
  fullPage: `${PREFIX}fullPage`,
  notFullPage: `${PREFIX}notFullPage`,
  centered: `${PREFIX}centered`,
  window: `${PREFIX}window`,
  bold: `${PREFIX}bold`,
  none: `${PREFIX}none`,
  transparent: `${PREFIX}transparent`,
  withoutHeader: `${PREFIX}withoutHeader`,
}

type StyledMaterialModalProps = MaterialModalProps & { zIndex: number }

// Added to remove React warnings due to props getting added to the DOM.
// See: https://github.com/mui/material-ui/issues/40336
const StyledMaterialModalWithProps = (props: StyledMaterialModalProps) => {
  const { zIndex, ...rest } = props
  return <MaterialModal {...rest} />
}

// @ts-ignore
const StyledMaterialModal = styled(StyledMaterialModalWithProps)(({ theme, zIndex }: StyledMaterialModalProps) => ({
  zIndex: zIndex,
  [`& .${classes.root}`]: {
    padding: '0 15%',
  },

  [`& .${classes.windowed}`]: {
    height: '30vh',
    width: '50vw',
    position: 'fixed',
    marginTop: '25vh',
    marginLeft: '25vw',
  },

  // The shell's title bar: 'Title bar/Logged in' (library 5825:29938 -> 6002:27130) - title 16/26 w500 (h5),
  // 60 tall, a #F0F0F0 hairline (border01), 16 to the glyph at the edge (8 + the icon button's own 8).
  [`& .${classes.title}`]: {
    ...theme.typography.h5,
  },

  [`& .${classes.header}`]: {
    background: theme.palette.background.default,
    height: constants.headerHeight,
  },

  [`& .${classes.headerBorder}`]: {
    borderBottom: `1px solid ${theme.palette.colors.border01}`,
  },

  [`& .${classes.actions}`]: {
    paddingLeft: theme.space.sm,
    paddingRight: theme.space.sm,
  },

  [`& .${classes.content}`]: {
    background: theme.palette.background.default,
  },

  // The body is exactly the window under the bar, so a step taller than the window scrolls
  // inside it rather than running off the bottom where nothing can reach it (#3690).
  [`& .${classes.fullPage}`]: {
    width: '100%',
    height: `calc(100vh - ${constants.headerHeight}px)`,
    overflowX: 'hidden',
    overflowY: 'auto',
  },

  [`& .${classes.withoutHeader}`]: {
    width: '100%',
    height: '100dvh',
    overflowX: 'hidden',
    overflowY: 'auto',
  },

  [`& .${classes.notFullPage}`]: {
    height: '100%',
    width: '100%',
  },

  [`& .${classes.centered}`]: {
    background: theme.palette.background.default,
    width: '100vw',
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    outline: 0,
  },

  [`& .${classes.window}`]: {
    background: theme.palette.background.default,
    width: 'fit-content',
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    outline: 0,
  },

  [`& .${classes.bold}`]: {},
  [`& .${classes.none}`]: {
    display: 'none',
  },
  [`& .${classes.transparent}`]: {
    backgroundColor: 'transparent',
  },
}))

const constants = {
  headerHeight: 60,
}

export const Modal: React.FC<IModalProps> = ({
  open,
  handleClose,
  title,
  canGoBack,
  isBold,
  step,
  setStep,
  handleBack,
  contentWidth,
  contentHeight,
  isCloseDisabled,
  alignCloseLeft,
  addBorder,
  children,
  testIdPrefix = '',
  windowed,
  fullPage = true,
  isTransparent = false,
  withoutHeader = false,
  withoutTitle = false,
  closeAriaLabel = 'Close',
  cornerRadius,
  disableEscapeKeyDown = false,
  ...otherProps
}) => {
  const zIndex = 1300
  return (
    <StyledMaterialModal
      disableEscapeKeyDown={disableEscapeKeyDown}
      zIndex={zIndex}
      open={open}
      onClose={handleClose}
      {...otherProps}
    >
      <Grid
        container
        direction='column'
        justifyContent='center'
        className={classNames({
          [classes.centered]: fullPage,
          [classes.window]: !fullPage,
          [classes.transparent]: isTransparent,
        })}
        style={cornerRadius !== undefined ? { borderRadius: cornerRadius, overflow: 'hidden' } : undefined}
      >
        <Grid
          container
          item
          className={classNames({
            [classes.header]: true,
            [classes.headerBorder]: addBorder && !withoutTitle,
            [classes.none]: isTransparent || withoutHeader,
          })}
          direction='row'
          alignItems='center'
        >
          <Grid
            item
            xs
            container
            direction={alignCloseLeft ? 'row-reverse' : 'row'}
            justifyContent='center'
            alignItems='center'
          >
            <Grid item xs>
              {withoutTitle ? null : (
                <Typography
                  variant='subtitle1'
                  className={classNames({
                    [classes.title]: true,
                    [classes.bold]: isBold,
                  })}
                  // 56 is the action column's own width (8 + the 40 icon button + 8), so this
                  // margin puts the title's centre back on the bar's centre rather than on the
                  // centre of what is left beside the glyph. The library centres it in the whole
                  // bar: in the shell (5825:29938 -> 6002:27130) the title sits at 358 of 715.
                  // At 36 nothing collided - the title box still stopped at the glyph column -
                  // it simply sat 10px off centre.
                  style={alignCloseLeft ? { marginRight: 56 } : { marginLeft: 56 }}
                  align='center'
                >
                  {title}
                </Typography>
              )}
            </Grid>
            <Grid item>
              <Grid
                container
                item
                justifyContent={alignCloseLeft ? 'flex-start' : 'flex-end'}
                className={classes.actions}
                data-testid={`${testIdPrefix}ModalActions`}
              >
                {canGoBack ? (
                  <IconButton
                    onClick={() => {
                      if (handleBack) {
                        return handleBack()
                      }
                      if (setStep && step) {
                        return setStep(step - 1)
                      }
                    }}
                    dataTestId={`${testIdPrefix}ModalBack`}
                  >
                    <BackIcon />
                  </IconButton>
                ) : (
                  !isCloseDisabled && (
                    <IconButton
                      onClick={() => {
                        if (handleClose) {
                          return handleClose({}, 'backdropClick')
                        }
                      }}
                      dataTestId={`${testIdPrefix}ModalClose`}
                      ariaLabel={closeAriaLabel}
                    >
                      <ClearIcon />
                    </IconButton>
                  )
                )}
              </Grid>
            </Grid>
          </Grid>
        </Grid>
        <Grid
          container
          item
          direction={'row'}
          justifyContent={'center'}
          className={classNames({
            [classes.fullPage]: fullPage,
            [classes.notFullPage]: !fullPage,
            [classes.withoutHeader]: isTransparent || withoutHeader,
            [classes.transparent]: isTransparent,
          })}
        >
          <Grid
            container
            item
            className={classNames({
              [classes.content]: true,
              [classes.transparent]: isTransparent,
            })}
            style={{ width: contentWidth, height: contentHeight }}
          >
            {children}
          </Grid>
        </Grid>
      </Grid>
    </StyledMaterialModal>
  )
}

Modal.defaultProps = {
  canGoBack: false,
  isBold: false,
  alignCloseLeft: false,
  contentWidth: 600,
  isCloseDisabled: false,
  addBorder: false,
}

export default Modal
