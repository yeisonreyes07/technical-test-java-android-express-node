package com.example.pruebaapp.ui.custom;

import android.animation.ValueAnimator;
import android.content.Context;
import android.content.res.TypedArray;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.text.TextUtils;
import android.util.AttributeSet;
import android.view.View;

import androidx.annotation.ColorInt;
import androidx.annotation.Nullable;

import com.example.pruebaapp.R;

public class ArcProgressView extends View {

    private static final float START_ANGLE = 180f;
    private static final float SWEEP_ANGLE = 180f;

    private Paint backgroundPaint;
    private Paint progressPaint;
    private Paint textPaint;
    private Paint borderPaint;
    private RectF arcRect;

    // Valores de progreso
    private int currentProgress = 0;
    private int maxProgress = 100;

    // Estilos configurables
    private float strokeWidth;
    private int backgroundColor;
    private int progressColor;
    private int textColor;
    private float textSize;
    private boolean showText;

    // Borde
    private int borderColor;
    private float borderWidth;
    private float cornerRadius;

    // Texto
    private String customText = "";

    public ArcProgressView(Context context) {
        super(context);
        init(context, null);
    }

    public ArcProgressView(Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        init(context, attrs);
    }

    public ArcProgressView(Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init(context, attrs);
    }

    private void init(Context context, AttributeSet attrs) {
        // Valores por defecto
        strokeWidth = dpToPx(12);
        backgroundColor = 0xFFE8E8E8;
        progressColor = 0xFF4CAF50;
        textColor = 0xFF000000;
        textSize = spToPx(16);
        showText = true;

        borderColor = 0x00000000; // transparente
        borderWidth = 0f;
        cornerRadius = 0f;

        if (attrs != null) {
            TypedArray a = context.obtainStyledAttributes(attrs, R.styleable.ArcProgressView);

            strokeWidth = a.getDimension(R.styleable.ArcProgressView_arcStrokeWidth, strokeWidth);
            backgroundColor = a.getColor(R.styleable.ArcProgressView_arcBackgroundColor, backgroundColor);
            progressColor = a.getColor(R.styleable.ArcProgressView_arcProgressColor, progressColor);

            textColor = a.getColor(R.styleable.ArcProgressView_arcTextColor, textColor);
            textSize = a.getDimension(R.styleable.ArcProgressView_arcTextSize, textSize);
            showText = a.getBoolean(R.styleable.ArcProgressView_arcShowText, showText);

            borderColor = a.getColor(R.styleable.ArcProgressView_arcBorderColor, borderColor);
            borderWidth = a.getDimension(R.styleable.ArcProgressView_arcBorderWidth, borderWidth);
            cornerRadius = a.getDimension(R.styleable.ArcProgressView_arcCornerRadius, cornerRadius);

            a.recycle();
        }

        setupPaints();
        arcRect = new RectF();
    }

    private void setupPaints() {
        backgroundPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        backgroundPaint.setStyle(Paint.Style.STROKE);
        backgroundPaint.setStrokeWidth(strokeWidth);
        backgroundPaint.setStrokeCap(Paint.Cap.ROUND);
        backgroundPaint.setColor(backgroundColor);

        progressPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        progressPaint.setStyle(Paint.Style.STROKE);
        progressPaint.setStrokeWidth(strokeWidth);
        progressPaint.setStrokeCap(Paint.Cap.ROUND);
        progressPaint.setColor(progressColor);

        textPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        textPaint.setTextAlign(Paint.Align.CENTER);
        textPaint.setTextSize(textSize);
        textPaint.setColor(textColor);

        borderPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        borderPaint.setStyle(Paint.Style.STROKE);
        borderPaint.setStrokeWidth(borderWidth);
        borderPaint.setColor(borderColor);
    }

    @Override
    protected void onSizeChanged(int w, int h, int oldw, int oldh) {
        super.onSizeChanged(w, h, oldw, oldh);

        float padding = strokeWidth / 2 + borderWidth / 2;
        float left = getPaddingLeft() + padding;
        float top = getPaddingTop() + padding;
        float right = w - getPaddingRight() - padding;
        float bottom = h - getPaddingBottom() - padding;

        arcRect.set(left, top, right, bottom);
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);

        // Borde opcional
        if (borderWidth > 0) {
            canvas.drawRoundRect(arcRect, cornerRadius, cornerRadius, borderPaint);
        }

        // Arco de fondo
        canvas.drawArc(arcRect, START_ANGLE, SWEEP_ANGLE, false, backgroundPaint);

        // Progreso
        float progressAngle = calculateProgressAngle();
        if (progressAngle > 0) {
            canvas.drawArc(arcRect, START_ANGLE, progressAngle, false, progressPaint);
        }

        // Texto
        if (showText) {
            drawCenteredText(canvas);
        }
    }

    private float calculateProgressAngle() {
        if (maxProgress <= 0) return 0;
        return (float) currentProgress / maxProgress * SWEEP_ANGLE;
    }

    private void drawCenteredText(Canvas canvas) {
        String textToDraw = !TextUtils.isEmpty(customText)
                ? customText
                : currentProgress + " / " + maxProgress;

        float centerX = arcRect.centerX();
        float centerY = arcRect.centerY() - ((textPaint.descent() + textPaint.ascent()) / 2);

        canvas.drawText(textToDraw, centerX, centerY, textPaint);
    }

    @Override
    protected void onMeasure(int widthMeasureSpec, int heightMeasureSpec) {
        int width = MeasureSpec.getSize(widthMeasureSpec);
        int height = width + (int) strokeWidth + getPaddingTop() + getPaddingBottom();
        setMeasuredDimension(width, height);
    }

    // ========= Métodos públicos =========

    public void setProgress(int progress) {
        this.currentProgress = Math.max(0, Math.min(progress, maxProgress));
        invalidate();
    }

    public void animateProgress(int target) {
        ValueAnimator animator = ValueAnimator.ofInt(currentProgress, target);
        animator.setDuration(800);
        animator.addUpdateListener(animation -> {
            currentProgress = (int) animation.getAnimatedValue();
            invalidate();
        });
        animator.start();
    }

    public void setMax(int max) {
        this.maxProgress = Math.max(1, max);
        this.currentProgress = Math.min(currentProgress, maxProgress);
        invalidate();
    }

    public void setCustomText(String text) {
        this.customText = text;
        invalidate();
    }
    

    public void setProgressColor(@ColorInt int color) {
        this.progressColor = color;
        progressPaint.setColor(color);
        invalidate();
    }

    public void setBackgroundArcColor(@ColorInt int color) {
        this.backgroundColor = color;
        backgroundPaint.setColor(color);
        invalidate();
    }

    public void setTextColor(@ColorInt int color) {
        this.textColor = color;
        textPaint.setColor(color);
        invalidate();
    }

    public void setTextSize(float sizePx) {
        this.textSize = sizePx;
        textPaint.setTextSize(sizePx);
        invalidate();
    }

    // ========= Helpers =========

    private float dpToPx(float dp) {
        return dp * getResources().getDisplayMetrics().density;
    }

    private float spToPx(float sp) {
        return sp * getResources().getDisplayMetrics().scaledDensity;
    }
}
